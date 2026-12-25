import clsx from 'clsx';
import { inlineMarkdown } from '@/lib/inline-markdown';

export const Heading1: React.FC<{
  children?: React.ReactNode;
  className?: string;
}> = ({ className, ...props }) => {
  return (
    <h2
      className={clsx(
        'text-4xl font-bold sm:text-5xl sm:font-extrabold',
        className,
      )}>
      {props.children}
    </h2>
  );
};

export const Heading2: React.FC<{
  children?: React.ReactNode;
  className?: string;
}> = ({ className, ...props }) => {
  return (
    <h1 className={clsx('text-4xl font-bold', className)}>{props.children}</h1>
  );
};

export const Heading3: React.FC<{
  children?: React.ReactNode;
  className?: string;
}> = ({ className, ...props }) => {
  return (
    <h3 className={clsx('text-xl font-bold text-opacity-75', className)}>
      {props.children}
    </h3>
  );
};

export const TextSmall: React.FC<{
  children?: React.ReactNode;
  className?: string;
}> = ({ className, ...props }) => {
  return <p className={clsx('text-light', className)}>{props.children}</p>;
};

export const Markdown: React.FC<{
  children?: React.ReactNode;
  className?: string;
  text?: string;
}> = ({ className, text, ...props }) => {
  return (
    <>
      <span
        className={clsx('markdown block', className)}
        {...props}
        dangerouslySetInnerHTML={{ __html: inlineMarkdown(text || '') }}
      />
    </>
  );
};
