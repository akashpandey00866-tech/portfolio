"use client";

import { useEffect, useRef, type ComponentProps, type MouseEvent } from "react";
import { useExperience } from "../providers/experience-provider";
import styles from "./contact-flight.module.css";

export function ContactLink({children, onClick, ...props}: ComponentProps<"a">) {
  const {motionEnabled} = useExperience();
  const cancel = useRef<(() => void) | null>(null);
  useEffect(() => () => cancel.current?.(), []);

  function launch(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button || event.metaKey || event.shiftKey || event.altKey || event.ctrlKey) return;
    const contact = document.getElementById("contact");
    const name = contact?.querySelector<HTMLInputElement>('input[name="name"]');
    if (!contact || !name) return;
    event.preventDefault();
    if (document.querySelector("[data-flight]")) return;

    const link = event.currentTarget;
    const source = link.querySelector("[data-ship]") ?? link;
    const box = source.getBoundingClientRect();
    const from = window.scrollY;
    const target = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight,
      from + contact.getBoundingClientRect().top - 98));
    const arrive = () => {
      if (location.hash !== "#contact") history.pushState(null, "", "#contact");
      window.scrollTo({top:target,behavior:"instant"});
      name.focus({preventScroll:true});
      if (name.getBoundingClientRect().bottom > innerHeight) name.scrollIntoView({block:"center",behavior:"instant"});
    };
    if (!motionEnabled || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      arrive();
      return;
    }

    // Keep the ship in screen space while the page moves underneath it.
    const ship = document.createElement("div");
    ship.dataset.flight = "";
    ship.setAttribute("aria-hidden","true");
    ship.className = styles.flight;
    document.body.append(ship);
    link.dataset.launched = "";
    const x0 = box.left + box.width / 2;
    const y0 = box.top + box.height / 2;
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      ship.remove();
      delete link.dataset.launched;
      cancel.current = null;
      window.removeEventListener("keydown", escape);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Tab") stop();
    };
    cancel.current = stop;
    window.addEventListener("keydown", escape);
    window.addEventListener("wheel", stop, {passive:true});
    window.addEventListener("touchstart", stop, {passive:true});
    const start = performance.now();
    function fly(now:number) {
      const t = Math.min(1, Math.max(0,(now-start)/1050));
      const u = t*t*(3-2*t);
      window.scrollTo({top:from+(target-from)*u,behavior:"instant"});
      const field = name!.getBoundingClientRect();
      const endX = field.right-36;
      const endY = field.top+field.height/2+window.scrollY-target;
      const bend = innerWidth*.42;
      const lift = Math.min(y0*.7,innerHeight*.38);
      const x = x0*(1-u)+endX*u+4*u*(1-u)*(bend-(x0+endX)/2);
      const y = y0*(1-u)+endY*u-4*u*(1-u)*lift;
      const angle = Math.atan2(endY-y0-4*(1-2*u)*lift,endX-x0+4*(1-2*u)*(bend-(x0+endX)/2));
      ship.style.transform = "translate("+x+"px,"+y+"px) translate(-50%,-50%) rotate("+angle+"rad) scale("+
        (.72+Math.sin(t*Math.PI)*.8-.32*u)+")";
      ship.style.opacity = String(Math.min(1,(1-t)*7));
      if(t<1) frame=requestAnimationFrame(fly);
      else {
        stop();
        arrive();
        name!.animate?.([{boxShadow:"0 0 28px #30f8c29e"},{boxShadow:"0 0 0 transparent"}],{duration:600});
      }
    }
    fly(start);
  }

  return <a {...props} href="#contact" onClick={launch}>
    {children ?? <><span className={styles.ship} data-ship="" aria-hidden="true"/>Contact me</>}
  </a>;
}

export function ContactShip(){
  return <ContactLink className={styles.launch}/>;
}
