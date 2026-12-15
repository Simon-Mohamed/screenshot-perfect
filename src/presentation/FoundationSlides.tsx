import { SlideLayout } from './SlideLayout';
import type { SlideProps } from './types';
export function CoverSlide(props: SlideProps) {
  return <SlideLayout {...props} theme="red" kicker="Information Technology Institute" cover>
    <div className="cover-content"><div className="slide-kicker cover-kicker">Instructor-led training · ITI Menoufia</div>
      <h1 className="slide-title-lg">JavaScript<br /><span className="cover-title-soft">Day {String(props.day).padStart(2, '0')}</span></h1>
      <p className="slide-body-lg cover-description">Your daily classroom presentation.</p>
      <div className="cover-status"><span className="status-dot" /><span className="slide-caption">Introduction · Course materials to follow</span></div>
    </div>
  </SlideLayout>;
}
export function AwaitingMaterialsSlide(props: SlideProps) {
  return <SlideLayout {...props} kicker={`Day ${String(props.day).padStart(2, '0')} · Introduction`}>
    <div className="paper-content"><div className="slide-kicker text-primary">Prepared for the classroom</div>
      <h2 className="slide-title">A space for<br />what comes next.</h2><div className="heading-rule" />
      <p className="slide-body-lg intro-copy">This presentation is ready for your instructor’s<br />topics, examples, and live demonstrations.</p>
      <div className="materials-note"><span className="slide-kicker">Course preparation</span><p className="slide-body">Lesson content will be added in the instructor’s teaching sequence.<br />No lesson topics have been added yet.</p></div>
    </div>
  </SlideLayout>;
}
export function ClosingSlide(props: SlideProps) {
  return <SlideLayout {...props} theme="ink" kicker={`Day ${String(props.day).padStart(2, '0')} · Closing`}>
    <div className="closing-content"><div className="slide-kicker">End of this presentation</div><h2 className="slide-title-lg">See you in<br /><span className="text-primary">the classroom.</span></h2><p className="slide-body-lg">Day {props.day} materials are being prepared.</p></div>
  </SlideLayout>;
}
