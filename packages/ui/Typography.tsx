import React from 'react';

interface HeadingProps {
  children: React.ReactNode;
  className?: string;
}

export function H1({ children, className = '' }: HeadingProps) {
  return (
    <h1 className={`text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 ${className}`}>
      {children}
    </h1>
  );
}

export function H2({ children, className = '' }: HeadingProps) {
  return (
    <h2 className={`text-2xl md:text-3xl font-semibold text-gray-900 dark:text-gray-100 ${className}`}>
      {children}
    </h2>
  );
}

export function H3({ children, className = '' }: HeadingProps) {
  return (
    <h3 className={`text-xl md:text-2xl font-semibold text-gray-800 dark:text-gray-200 ${className}`}>
      {children}
    </h3>
  );
}

export function H4({ children, className = '' }: HeadingProps) {
  return (
    <h4 className={`text-lg md:text-xl font-medium text-gray-800 dark:text-gray-200 ${className}`}>
      {children}
    </h4>
  );
}

interface TextProps {
  children: React.ReactNode;
  className?: string;
}

export function Body({ children, className = '' }: TextProps) {
  return (
    <p className={`text-base text-gray-700 dark:text-gray-300 leading-relaxed ${className}`}>
      {children}
    </p>
  );
}

export function Small({ children, className = '' }: TextProps) {
  return (
    <span className={`text-sm text-gray-600 dark:text-gray-400 ${className}`}>
      {children}
    </span>
  );
}

export function Label({ children, className = '' }: TextProps) {
  return (
    <label className={`text-sm font-medium text-gray-700 dark:text-gray-300 ${className}`}>
      {children}
    </label>
  );
}
