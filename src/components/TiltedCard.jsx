import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import styles from './TiltedCard.module.css';

const springValues = {
  damping: 20,    // 增加阻尼，让复位更稳
  stiffness: 200, // 增加刚性，响应更快
  mass: 1
};

export default function TiltedCard({
  imageSrc,
  altText = 'Tilted card image',
  captionText = '',
  containerHeight = '300px',
  containerWidth = '100%',
  imageHeight = '300px',
  imageWidth = '100%',
  scaleOnHover = 1.05,
  rotateAmplitude = 12,
  showMobileWarning = true,
  showTooltip = false, // 建议关闭 tooltip 以防 removeChild 报错
  overlayContent = null,
  displayOverlayContent = false
}) {
  const ref = useRef(null);
  
  // 【新增】定义悬停状态，用于切换静态/动态模式
  const [isHovering, setIsHovering] = useState(false);

  const x = useMotionValue();
  const y = useMotionValue();
  const rotateX = useSpring(useMotionValue(0), springValues);
  const rotateY = useSpring(useMotionValue(0), springValues);
  const scale = useSpring(1, springValues);
  const opacity = useSpring(0);
  const rotateFigcaption = useSpring(0, {
    stiffness: 350,
    damping: 30,
    mass: 1
  });

  const [lastY, setLastY] = useState(0);

  function handleMouse(e) {
    if (!ref.current || !isHovering) return;

    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left - rect.width / 2;
    const offsetY = e.clientY - rect.top - rect.height / 2;

    const rotationX = (offsetY / (rect.height / 2)) * -rotateAmplitude;
    const rotationY = (offsetX / (rect.width / 2)) * rotateAmplitude;

    rotateX.set(rotationX);
    rotateY.set(rotationY);

    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);

    const velocityY = offsetY - lastY;
    rotateFigcaption.set(-velocityY * 0.6);
    setLastY(offsetY);
  }

  function handleMouseEnter() {
    setIsHovering(true); // 激活 3D 效果
    scale.set(scaleOnHover);
    opacity.set(1);
  }

  function handleMouseLeave() {
    setIsHovering(false); // 彻底回归静态，关闭 3D 模式
    opacity.set(0);
    scale.set(1);
    rotateX.set(0);
    rotateY.set(0);
    rotateFigcaption.set(0);
  }

  return (
    <figure
      ref={ref}
      className={styles.tiltedCardFigure}
      style={{
        height: containerHeight,
        width: containerWidth,
        display: 'block',
      }}
      onMouseMove={handleMouse}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {showMobileWarning && (
        <div className={styles.tiltedCardMobileAlert}>This effect is not optimized for mobile. Check on desktop.</div>
      )}

      <motion.div
        className={styles.tiltedCardInner}
        style={{
          // 关键：非悬浮状态下强制 rotate 为 0，确保文字绝对清晰
          rotateX: isHovering ? rotateX : 0,
          rotateY: isHovering ? rotateY : 0,
          scale,
          // 静态时设为 flat，动态时设为 preserve-3d
          transformStyle: isHovering ? 'preserve-3d' : 'flat',
        }}
      >
        <motion.img
          src={imageSrc}
          alt={altText}
          className={styles.tiltedCardImg}
        />

        {displayOverlayContent && overlayContent && (
          <motion.div 
            className={styles.tiltedCardOverlay}
            style={{ 
               // 静态时取消 translateZ，防止文字层级导致的模糊
               transform: isHovering ? 'translateZ(20px)' : 'none',
               transition: 'transform 0.2s ease-out'
             }}
          >
            {overlayContent}
          </motion.div>
        )}
      </motion.div>

      {showTooltip && (
        <motion.figcaption
          className={styles.tiltedCardCaption}
          style={{
            x,
            y,
            opacity,
            rotate: rotateFigcaption
          }}
        >
          {captionText}
        </motion.figcaption>
      )}
    </figure>
  );
}