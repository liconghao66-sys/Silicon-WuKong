import React, { useEffect, useState } from 'react';
import { animate } from "motion";

export default function CountUp({ to, duration = 1.5, decimals }) {
  const [count, setCount] = useState(0);
  const [displayType, setDisplayType] = useState('number'); // 'number' 或 'percentage'

  useEffect(() => {
    let finalValue = to;
    let type = 'number';
    let autoDecimals = decimals;

    // 处理字符串输入
    if (typeof to === 'string') {
      // 判断是否为百分数（包含%号）
      if (to.includes('%')) {
        type = 'percentage';
        // 提取数字部分（去除%号和逗号）
        const numberStr = to.replace(/%/g, '').replace(/,/g, '');
        finalValue = parseFloat(numberStr);
        
        // 如果没有指定decimals，从输入中自动推断小数位数
        if (decimals === undefined && numberStr.includes('.')) {
          autoDecimals = numberStr.split('.')[1].length;
        }
      } else {
        // 普通数字字符串
        finalValue = parseFloat(to.replace(/,/g, ''));
      }
    } else if (typeof to === 'number') {
      // 直接传入数字，保持为数字类型
      finalValue = to;
    }

    setDisplayType(type);

    const controls = animate(0, finalValue, {
      duration: duration,
      onUpdate: (value) => {
        // 根据类型处理小数位数
        if (autoDecimals !== undefined) {
          setCount(value.toFixed(autoDecimals));
        } else if (type === 'percentage' && decimals === undefined) {
          // 百分数且未指定decimals时，保留1位小数
          setCount(value.toFixed(1));
        } else {
          setCount(value);
        }
      },
    });

    return () => controls.stop();
  }, [to, duration, decimals]);

  // 格式化输出
  let displayValue = count;
  
  if (typeof count === 'number' || typeof count === 'string') {
    const numValue = typeof count === 'string' ? parseFloat(count) : count;
    
    // 确定小数位数
    let decimalPlaces;
    if (decimals !== undefined) {
      decimalPlaces = decimals;
    } else if (displayType === 'percentage') {
      // 百分数默认显示1位小数
      decimalPlaces = 1;
    } else {
      // 整数不显示小数
      decimalPlaces = 0;
    }
    
    displayValue = numValue.toLocaleString(undefined, {
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces,
    });
  }

  return <span>{displayValue}{displayType === 'percentage' ? '%' : ''}</span>;
}