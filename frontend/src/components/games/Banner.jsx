import { useState, useEffect, useRef, useCallback } from 'react';

const BANNERS = [
  'https://maanwin1.com/img/6015/other/122744334-187552-file_20261017122744322.webp',
  'https://maanwin1.com/img/6015/other/012521395-140858-file_20260919132521386.webp',
  'https://maanwin1.com/img/6015/other/124714688-221894-file_20261030124714681.webp',
];

const Banner = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  const sliderRef = useRef(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollLeftRef = useRef(0);
  const touchStartXRef = useRef(0);

  // Auto-slide every 3 seconds when not interacting
  useEffect(() => {
    if (isInteracting || isDragging) return;

    const timer = setInterval(() => {
      if (!sliderRef.current) return;
      const slideWidth = sliderRef.current.clientWidth;
      if (slideWidth <= 0) return;

      const nextIndex = (activeIndex + 1) % BANNERS.length;
      sliderRef.current.scrollTo({
        left: nextIndex * slideWidth,
        behavior: 'smooth',
      });
      setActiveIndex(nextIndex);
    }, 3000);

    return () => clearInterval(timer);
  }, [activeIndex, isInteracting, isDragging]);

  // Keep active slide centered on window resize
  useEffect(() => {
    const handleResize = () => {
      if (!sliderRef.current) return;
      const slideWidth = sliderRef.current.clientWidth;
      if (slideWidth <= 0) return;
      sliderRef.current.scrollTo({
        left: activeIndex * slideWidth,
        behavior: 'instant',
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeIndex]);

  // Update active dot based on scroll position
  const handleScroll = useCallback(() => {
    if (!sliderRef.current || isDraggingRef.current) return;
    const slideWidth = sliderRef.current.clientWidth;
    if (slideWidth > 0) {
      const calculatedIndex = Math.round(sliderRef.current.scrollLeft / slideWidth);
      const clamped = Math.max(0, Math.min(calculatedIndex, BANNERS.length - 1));
      if (clamped !== activeIndex) {
        setActiveIndex(clamped);
      }
    }
  }, [activeIndex]);

  // Scroll to a specific slide index
  const handleScrollToSlide = useCallback((index) => {
    if (!sliderRef.current) return;
    const slideWidth = sliderRef.current.clientWidth;
    sliderRef.current.scrollTo({
      left: index * slideWidth,
      behavior: 'smooth',
    });
    setActiveIndex(index);
  }, []);

  const handlePrev = useCallback(() => {
    const prevIndex = (activeIndex - 1 + BANNERS.length) % BANNERS.length;
    handleScrollToSlide(prevIndex);
  }, [activeIndex, handleScrollToSlide]);

  const handleNext = useCallback(() => {
    const nextIndex = (activeIndex + 1) % BANNERS.length;
    handleScrollToSlide(nextIndex);
  }, [activeIndex, handleScrollToSlide]);

  const handleDotClick = useCallback((index) => {
    handleScrollToSlide(index);
  }, [handleScrollToSlide]);

  // Mouse Drag Handlers (Desktop)
  const handleMouseDown = (e) => {
    if (!sliderRef.current) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    setIsInteracting(true);
    startXRef.current = e.pageX - sliderRef.current.offsetLeft;
    startScrollLeftRef.current = sliderRef.current.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current || !sliderRef.current) return;
    e.preventDefault();
    const x = e.pageX - sliderRef.current.offsetLeft;
    const distance = (x - startXRef.current) * 1.1;
    sliderRef.current.scrollLeft = startScrollLeftRef.current - distance;
  };

  const handleMouseUp = useCallback((e) => {
    if (!isDraggingRef.current || !sliderRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    setIsInteracting(false);

    const slideWidth = sliderRef.current.clientWidth;
    if (slideWidth <= 0) return;

    const dragDistance = (e.pageX - sliderRef.current.offsetLeft) - startXRef.current;
    let targetIndex = activeIndex;

    if (dragDistance < -45) {
      targetIndex = (activeIndex + 1) % BANNERS.length;
    } else if (dragDistance > 45) {
      targetIndex = (activeIndex - 1 + BANNERS.length) % BANNERS.length;
    }

    sliderRef.current.scrollTo({
      left: targetIndex * slideWidth,
      behavior: 'smooth',
    });
    setActiveIndex(targetIndex);
  }, [activeIndex]);

  const handleMouseLeave = useCallback((e) => {
    if (isDraggingRef.current) {
      handleMouseUp(e);
    } else {
      setIsInteracting(false);
    }
  }, [handleMouseUp]);

  const handleMouseEnter = () => {
    setIsInteracting(true);
  };

  // Touch Swipe Handlers (Mobile)
  const handleTouchStart = (e) => {
    setIsInteracting(true);
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    setIsInteracting(false);
    if (!sliderRef.current) return;
    const slideWidth = sliderRef.current.clientWidth;
    if (slideWidth <= 0) return;

    const touchEndX = e.changedTouches[0].clientX;
    const deltaX = touchEndX - touchStartXRef.current;

    let targetIndex = activeIndex;
    if (deltaX < -45) {
      targetIndex = (activeIndex + 1) % BANNERS.length;
    } else if (deltaX > 45) {
      targetIndex = (activeIndex - 1 + BANNERS.length) % BANNERS.length;
    }

    sliderRef.current.scrollTo({
      left: targetIndex * slideWidth,
      behavior: 'smooth',
    });
    setActiveIndex(targetIndex);
  };

  return (
    <section className="w-full px-3.5 my-3 select-none">
      <div
        className="relative w-full overflow-hidden rounded-2xl shadow-xs border border-gray-200 bg-gray-50 group"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Banner Images Slider */}
        <div
          ref={sliderRef}
          onScroll={handleScroll}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`flex w-full overflow-x-auto scroll-smooth ${
            isDragging ? 'snap-none cursor-grabbing' : 'snap-x snap-mandatory cursor-grab'
          }`}
        >
          {BANNERS.map((bannerUrl, index) => (
            <figure
              key={index}
              className="w-full shrink-0 snap-center overflow-hidden aspect-[2.4/1] sm:aspect-[2.7/1] relative flex items-center justify-center bg-gray-100"
            >
              <img
                src={bannerUrl}
                alt={`Promotion Banner ${index + 1}`}
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                className="w-full h-full object-cover select-none pointer-events-none"
              />
            </figure>
          ))}
        </div>

   

        {/* Pagination Dots Indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10 bg-black/25 backdrop-blur-xs px-2 py-1 rounded-full">
          {BANNERS.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleDotClick(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                activeIndex === index
                  ? 'w-5 bg-white shadow-xs'
                  : 'w-1.5 bg-white/60 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Banner;
