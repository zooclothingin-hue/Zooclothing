"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";

// Inline Icons (Zero external dependencies)
const ChevronLeftIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

export interface CarouselItem {
  category?: string;
  tile?: number | null;
  tag?: string;
  titleLine1: string;
  titleLine2?: string;
  desc?: string;
  img: string;
  ctaText?: string;
  ctaUrl?: string;
}

export interface CoverFlowCarouselProps {
  items?: CarouselItem[];
  sectionLabel?: string;
  subtitle?: string;
  allLabel?: string;
  onShopAll?: () => void;
  initialIndex?: number;
  autoplay?: boolean;
  autoplayDelay?: number;
  className?: string;
  onCtaClick?: (item: CarouselItem) => void;
}

export function CoverFlowCarousel({
  items = [],
  sectionLabel = "Shop by category",
  subtitle, allLabel, onShopAll, initialIndex = 0,
  autoplay = true,
  autoplayDelay = 3600,
  className = "",
  onCtaClick,
}: CoverFlowCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [restart, setRestart] = useState(0);
  const restartDelay = () => setRestart(n => n + 1);
  const touchStartX = useRef(0);
  const total = items.length;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goToSlide = (idx: number) => {
    setCurrentIndex(idx % total);
  };

  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const node = useRef<HTMLElement>(null);
  const touchStartY = useRef(0);
  const selected = currentIndex < total ? currentIndex : 0;
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(motion.matches);
    update();
    motion.addEventListener("change", update);
    const visibility = () => setPageVisible(!document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    if (node.current) observer.observe(node.current);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (!autoplay || paused || reduced || !pageVisible || !inView || total <= 1) return;
    const timer = window.setTimeout(nextSlide, autoplayDelay);
    return () => window.clearTimeout(timer);
  }, [autoplay, autoplayDelay, currentIndex, restart, nextSlide, total, paused, reduced, inView, pageVisible]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(diff) > 45 && Math.abs(diff) > Math.abs(dy)) {
      restartDelay();
      if (diff < 0) nextSlide();
      else prevSlide();
    }
  };
  if (!total) return null;
  const current = items[selected];
  const photo = (item: CarouselItem) => {
    const tile = item.tile;
    if (tile != null && item.img === "assets/catalog.webp") {
      return <span className="cf-photo" style={{backgroundImage:'url("assets/catalog.webp")',
        backgroundSize:"300% 200%",backgroundPosition:(tile%3)*50+"% "+Math.floor(tile/3)*100+"%"}} />;
    }
    return <img className="cf-photo" src={item.img} alt="" draggable={false} />;
  };
  // With four categories, tuck the opposite card behind the active one until it rotates in.
  const cards=items.map((item,idx)=>{
    const offset=(idx-selected+total)%total;
    return {item,idx,position:offset>total/2?offset-total:offset,mirror:false};
  });
  if(total===2) {
    const opposite=cards[(selected+total/2)%total];
    cards.push({...opposite,position:-total/2,mirror:true});
  }
  return (
    <section ref={node} className={`zoo-flow ${className}`} aria-roledescription="carousel"
      aria-label={sectionLabel || "Categories"}
      onKeyDown={e=>{
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault(); restartDelay();
        if(e.key==="ArrowLeft")prevSlide();else nextSlide();
      }}
      onFocus={e=>{if(e.target.matches(":focus-visible")&&!e.target.closest(".cf-play"))setPaused(true)}}
      onPointerDown={restartDelay} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <div className="cf-halo" aria-hidden="true">{photo(current)}</div>
      <div className="cf-inner">
        <div className="cf-heading">
          <h2>{sectionLabel}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <div className="cf-stage">
          {cards.map(({item,idx,position,mirror})=>{
            const depth=Math.abs(position);
            const isCenter=depth===0;
            const sign=Math.sign(position);
            const behind=total===4&&depth===2;
            const transform=behind?"translateX(0%) scale(.45) rotateY(0deg)":isCenter ? "translateX(0%) scale(1) rotateY(0deg)"
             : depth===1 ? `translateX(${sign*86}%) scale(.84) rotateY(${-sign*24}deg)`
             : `translateX(${sign*155}%) scale(.68) rotateY(${-sign*38}deg)`;
            return (
              <button type="button" key={mirror?"reflection":idx}
                className="cf-card" aria-hidden={!isCenter} tabIndex={isCenter?0:-1}
                aria-label={isCenter?`Shop ${item.titleLine1}`:`Show ${item.titleLine1}`}
                data-center={isCenter} style={{transform,zIndex:30-10*depth,opacity:behind?0:isCenter?1:depth===1?.82:.48,
                  pointerEvents:behind?"none":"auto",
                  filter:isCenter?"brightness(1)":depth===1?"brightness(.8)":"brightness(.63) blur(1px)"}}
                onClick={()=>{
                  restartDelay();
                  if(!isCenter){goToSlide(idx);return}
                  if(onCtaClick)onCtaClick(item);
                  else if(item.ctaUrl)location.assign(item.ctaUrl);
                }}>
                {photo(item)}
                <span className="cf-copy">
                  {item.tag&&<span className="cf-tag">{item.tag}</span>}
                  <strong>{item.titleLine1}</strong>
                  {item.titleLine2&&<span>{item.titleLine2}</span>}
                  {item.desc&&<span className="cf-summary">{item.desc}</span>}
                  <span className="cf-cta">{item.ctaText || "Shop now"}</span>
                </span>
              </button>
            );
          })}
        </div>
        {total>1&&<div className="cf-controls">
          <button type="button" className="cf-step" aria-label="Previous category" onClick={()=>{restartDelay();prevSlide()}}><ChevronLeftIcon /></button>
          {items.map((item,idx)=><button type="button" className="cf-dot" key={idx}
            aria-label={`Show ${item.titleLine1}`} aria-current={selected===idx}
            onClick={()=>{restartDelay();goToSlide(idx)}} />)}
          <button type="button" className="cf-step" aria-label="Next category" onClick={()=>{restartDelay();nextSlide()}}><ChevronRightIcon /></button>
          {autoplay&&!reduced&&<button type="button" className="cf-play"
            aria-label={paused?"Play slideshow":"Pause slideshow"} onClick={()=>setPaused(!paused)}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d={paused?"M4 2L14 8L4 14Z":"M4 2h3v12H4zM10 2h3v12h-3z"}/>
            </svg>
          </button>}
        </div>}
        {onShopAll && allLabel && <button type="button" className="cf-all" onClick={onShopAll}>{allLabel}</button>}
        <span className="cf-reader" aria-live={paused?"polite":"off"}>{current.titleLine1}, {selected+1} of {total}</span>
      </div>
    </section>
  );
}

export const Component = CoverFlowCarousel;
export default CoverFlowCarousel;
