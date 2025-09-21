
import React, { useEffect, useRef } from 'react';

export const useSyncedScroll = <T extends HTMLElement, U extends HTMLElement>(
  ref1: React.RefObject<T>,
  ref2: React.RefObject<U>
) => {
  const isScrollingRef = useRef<number | null>(null);

  useEffect(() => {
    const el1 = ref1.current;
    const el2 = ref2.current;

    if (!el1 || !el2) return;

    const handleScroll = (scrollingEl: T | U, targetEl: T | U, id: number) => {
      if (isScrollingRef.current !== null && isScrollingRef.current !== id) {
        return;
      }
      isScrollingRef.current = id;
      
      const { scrollTop, scrollHeight, clientHeight } = scrollingEl;
      const scrollRatio = scrollTop / (scrollHeight - clientHeight);
      
      targetEl.scrollTop = scrollRatio * (targetEl.scrollHeight - targetEl.clientHeight);
    };
    
    const handleScroll1 = () => handleScroll(el1, el2, 1);
    const handleScroll2 = () => handleScroll(el2, el1, 2);

    const resetScrolling = () => {
      isScrollingRef.current = null;
    };
    
    el1.addEventListener('scroll', handleScroll1);
    el2.addEventListener('scroll', handleScroll2);
    el1.addEventListener('scrollend', resetScrolling);
    el2.addEventListener('scrollend', resetScrolling);

    return () => {
      el1.removeEventListener('scroll', handleScroll1);
      el2.removeEventListener('scroll', handleScroll2);
      el1.removeEventListener('scrollend', resetScrolling);
      el2.removeEventListener('scrollend', resetScrolling);
    };
  }, [ref1, ref2]);
};
