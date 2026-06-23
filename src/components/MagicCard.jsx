import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import styles from './MagicCard.module.css';

const MagicCard = ({ children }) => {
  const cardRef = useRef(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    // 性能优化：使用 quickSetter
    const setX = gsap.quickSetter(el, "--glow-x", "px");
    const setY = gsap.quickSetter(el, "--glow-y", "px");

    const handleMouseMove = (e) => {
      const rect = el.getBoundingClientRect();
      setX(e.clientX - rect.left);
      setY(e.clientY - rect.top);
    };

    // 点击波纹效果
    const handleClick = (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const ripple = document.createElement('div');
      ripple.style.cssText = `
        position: absolute;
        width: 2px; height: 2px;
        background: rgba(59, 130, 246, 0.4);
        border-radius: 50%;
        left: ${x}px; top: ${y}px;
        pointer-events: none;
        z-index: 10;
      `;
      el.appendChild(ripple);

      gsap.to(ripple, {
        scale: 500,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.out',
        onComplete: () => ripple.remove()
      });
    };

    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('click', handleClick);
    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <div ref={cardRef} className={styles.magicCard}>
      <div className={styles.cardContent}>
        {children}
      </div>
    </div>
  );
};

export default MagicCard;