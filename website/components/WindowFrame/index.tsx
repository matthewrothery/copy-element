import type { HTMLAttributes, ReactElement, ReactNode, Ref } from "react";
import "./WindowFrame.css";

type WindowFrameProps = HTMLAttributes<HTMLDivElement> & {
  /** Address or window title shown in the bar. */
  title: string;
  /** Right side of the bar. */
  aside?: ReactNode;
  ref?: Ref<HTMLDivElement>;
};

/** Browser-style frame for product pictures and demos. */
export function WindowFrame({ title, aside, className, children, ...rest }: WindowFrameProps): ReactElement {
  return (
    <div {...rest} className={className ? `window-frame ${className}` : "window-frame"}>
      <div className="window-frame__bar">
        <span className="window-frame__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="window-frame__title">{title}</span>
        {aside != null && <span className="window-frame__aside">{aside}</span>}
      </div>
      {children}
    </div>
  );
}
