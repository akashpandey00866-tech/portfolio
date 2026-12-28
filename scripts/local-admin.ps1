$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$cli = '.\node_modules\.bin\supabase.cmd'
if (!(Test-Path -LiteralPath $cli)) { throw 'Install the project dependencies with npm ci first.' }
if (!(Test-Path -LiteralPath '\\.\pipe\docker_engine') -and (Test-Path -LiteralPath '\\.\pipe\podman-machine-default')) {
    $env:DOCKER_HOST = 'npipe:////./pipe/podman-machine-default'
}
if ($env:DOCKER_HOST -and $env:DOCKER_HOST -notin @('npipe:////./pipe/docker_engine','npipe:////./pipe/podman-machine-default')) {
    throw 'Select a local Windows container engine first.'
}
& $cli start | Out-Null
if ($LASTEXITCODE) { throw 'Start the local container engine and retry.' }
& $cli migration up --local
if ($LASTEXITCODE) { throw 'Local migrations failed.' }
$settings = @{}
& $cli status -o env --override-name api.url=API_URL --override-name auth.anon_key=ANON_KEY --override-name auth.service_role_key=SERVICE_ROLE_KEY | ForEach-Object {
    if ($_ -match '^([A-Z_]+)="([^"]+)"$') { $settings[$Matches[1]] = $Matches[2] }
}
$api = 'http://127.0.0.1:54321'
if ($settings.API_URL -ne $api -or !$settings.ANON_KEY -or !$settings.SERVICE_ROLE_KEY) {
    throw 'Expected the local Nexora API and local keys.'
}
$path = Join-Path (Get-Location) '.env.local'
$lines = @(
    "NEXT_PUBLIC_SUPABASE_URL=$api",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY=$($settings.ANON_KEY)",
    "SUPABASE_SERVICE_ROLE_KEY=$($settings.SERVICE_ROLE_KEY)"
)
if (Test-Path -LiteralPath $path) {
    $existing = Get-Content -LiteralPath $path
    foreach ($line in $lines) {
        if ($existing -cnotcontains $line) { throw 'Existing .env.local differs. It was left untouched.' }
    }
} else {
    $lines += 'NEXT_PUBLIC_SITE_URL=http://localhost:3300','NEXT_PUBLIC_SAMPLE_MODE=true'
    $lines | Out-File -FilePath $path -Encoding ascii -NoClobber
}
$email = Read-Host 'Local administrator email'
if ($email -notmatch '^[^@\s]+@[^@\s]+\.[^@\s]+$') { throw 'Invalid email.' }
$secure = Read-Host 'New local password (hidden)' -AsSecureString
if ($secure.Length -lt 8) { throw 'Use at least eight characters.' }
$headers = @{apikey=$settings.SERVICE_ROLE_KEY; Authorization="Bearer $($settings.SERVICE_ROLE_KEY)"}
function Invoke-LocalPost($route, $data, $auth) {
    Invoke-RestMethod -Method Post -Uri "$api/$route" -Headers $auth -ContentType 'application/json' -Body ([Text.Encoding]::UTF8.GetBytes(($data | ConvertTo-Json -Compress))) -MaximumRedirection 0
}
try {
    $credentials = @{email=$email; password=[Net.NetworkCredential]::new('', $secure).Password}
    $anon = @{apikey=$settings.ANON_KEY}
    try {
        $session = Invoke-LocalPost 'auth/v1/token?grant_type=password' $credentials $anon
    } catch {
        $created = Invoke-LocalPost 'auth/v1/admin/users' ($credentials + @{email_confirm=$true}) $headers
        $session = Invoke-LocalPost 'auth/v1/token?grant_type=password' $credentials $anon
        if (!$created.id -or $created.id -ne $session.user.id) { throw 'Account verification failed.' }
    }
    if (!$session.user.id -or $session.user.email -ne $email -or !$session.user.email_confirmed_at) { throw 'Verify the local email first.' }
    $headers.Prefer = 'resolution=ignore-duplicates,return=minimal'
    Invoke-LocalPost 'rest/v1/administrator_roles' @{id=$session.user.id} $headers | Out-Null
    $verified = Invoke-LocalPost 'rest/v1/rpc/is_admin' @{} @{apikey=$settings.ANON_KEY; Authorization="Bearer $($session.access_token)"}
    if ($verified -ne $true) { throw 'Local role verification failed.' }
    Write-Output 'Local admin provisioned. Restart Next.js on localhost port 3300 and visit /admin/login.'
} finally {
    $credentials = $null
    $session = $null
    $secure.Dispose()
}
