import type {TimelineEvent} from '../types';
import {date} from '../lib/format';
export function Timeline({events}:{events:TimelineEvent[]}){return <ol className="timeline">{[...events].reverse().map((event,i)=><li key={`${event.at}-${i}`}><span className="timeline-dot"/><p className="font-medium text-sm">{event.action}</p><p className="muted text-xs mt-1">{event.by} · {date(event.at)}</p></li>)}</ol>}
export default Timeline;
