export function EmptyState() {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        textAlign: 'center',
        color: 'var(--ytq-text-secondary, #606060)',
      }}
    >
      <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }}>
        {'\uD83C\uDFB5'}
      </div>
      <div style={{ fontSize: '16px', fontWeight: 500, marginBottom: '8px' }}>
        Your queue is empty
      </div>
      <div style={{ fontSize: '13px', lineHeight: 1.5, maxWidth: '240px' }}>
        Hover over any video thumbnail and click the{' '}
        <strong style={{ color: '#ff0000' }}>+</strong> button to add it to your queue.
      </div>
      <div
        style={{
          fontSize: '12px',
          marginTop: '16px',
          padding: '8px 12px',
          background: 'var(--ytq-hover, rgba(0,0,0,0.05))',
          borderRadius: '8px',
        }}
      >
        Tip: Press <strong>Shift+Q</strong> to toggle this sidebar
      </div>
    </div>
  );
}
