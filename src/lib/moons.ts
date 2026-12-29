export const moons = [
  ["Earth","Moon","The Moon helps create tides in Earth’s oceans."],
  ["Mars","Phobos","Phobos is the larger of Mars’s two moons. It travels around Mars in less than eight hours."],
  ["Mars","Deimos","Deimos is smaller and farther from Mars than Phobos."],
  ["Jupiter","Io","Io has hundreds of volcanoes. Some send lava fountains high above its surface."],
  ["Jupiter","Europa","Scientists think a saltwater ocean lies under Europa’s icy surface."],
  ["Jupiter","Ganymede","Ganymede is the largest moon in our solar system. It is wider than Mercury."],
  ["Jupiter","Callisto","Thousands of impact craters cover Callisto’s ancient surface."],
  ["Saturn","Titan","Saturn’s largest moon has a thick atmosphere and lakes of liquid methane and ethane."],
  ["Saturn","Enceladus","Enceladus sprays water vapor and ice from cracks near its south pole."],
  ["Uranus","Miranda","Deep canyons and steep cliffs cut across Miranda’s icy landscape."],
  ["Neptune","Triton","Triton orbits Neptune in the opposite direction to the planet’s spin."],
].map(([planet,name,fact])=>({planet,name,fact,visible:true}));
export type Moon = typeof moons[number];
export const moonSettingsId="db835506-30a9-46ae-9449-abeda0b375e7";
