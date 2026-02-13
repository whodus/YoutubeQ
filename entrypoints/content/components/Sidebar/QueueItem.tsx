import type { QueueItem as QueueItemType } from '@/lib/models';

interface QueueItemProps {
  item: QueueItemType;
  index: number;
  isNowPlaying: boolean;
  onRemove: (id: string) => void;
  onClick: (index: number) => void;
}

export function QueueItemRow({
  item,
  index,
  isNowPlaying,
  onRemove,
  onClick,
}: QueueItemProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '8px 12px',
        gap: '8px',
        cursor: 'pointer',
        background: isNowPlaying
          ? 'var(--ytq-now-playing-bg, rgba(255,0,0,0.05))'
          : 'var(--ytq-item-bg, transparent)',
        borderLeft: isNowPlaying ? '3px solid #ff0000' : '3px solid transparent',
        transition: 'background 0.15s ease',
      }}
      onClick={() => onClick(index)}
      onMouseEnter={(e) => {
        if (!isNowPlaying) {
          (e.currentTarget as HTMLElement).style.background =
            'var(--ytq-hover, rgba(0,0,0,0.05))';
        }
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = isNowPlaying
          ? 'var(--ytq-now-playing-bg, rgba(255,0,0,0.05))'
          : 'var(--ytq-item-bg, transparent)';
      }}
    >
      {/* Drag handle */}
      <div
        class="ytq-drag-handle"
        style={{
          cursor: 'grab',
          color: 'var(--ytq-text-secondary, #606060)',
          fontSize: '14px',
          flexShrink: 0,
          userSelect: 'none',
          width: '16px',
          textAlign: 'center',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {'\u2630'}
      </div>

      {/* Thumbnail */}
      <div
        style={{
          width: '80px',
          height: '45px',
          borderRadius: '4px',
          overflow: 'hidden',
          flexShrink: 0,
          position: 'relative',
        }}
      >
        <img
          src={item.thumbnailUrl}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          loading="lazy"
        />
        <span
          style={{
            position: 'absolute',
            bottom: '2px',
            right: '2px',
            background: 'rgba(0,0,0,0.8)',
            color: '#fff',
            fontSize: '10px',
            padding: '1px 4px',
            borderRadius: '2px',
            fontFamily: 'monospace',
          }}
        >
          {item.durationFormatted}
        </span>
      </div>

      {/* Info */}
      <div style={{ flex: 1, overflow: 'hidden', minWidth: 0 }}>
        <div
          style={{
            fontSize: '13px',
            fontWeight: isNowPlaying ? 600 : 400,
            lineHeight: 1.3,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={item.title}
        >
          {isNowPlaying && (
            <span style={{ color: '#ff0000', marginRight: '4px' }}>{'\u25B6'}</span>
          )}
          {item.title}
        </div>
        <div
          style={{
            fontSize: '11px',
            color: 'var(--ytq-text-secondary, #606060)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.channelName}
        </div>
      </div>

      {/* Remove button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove(item.id);
        }}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--ytq-text-secondary, #606060)',
          cursor: 'pointer',
          fontSize: '16px',
          padding: '4px',
          lineHeight: 1,
          flexShrink: 0,
          borderRadius: '50%',
          width: '28px',
          height: '28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'inherit',
        }}
        title="Remove from queue"
      >
        {'\u2715'}
      </button>
    </div>
  );
}
