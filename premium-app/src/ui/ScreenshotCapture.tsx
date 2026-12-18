export function ScreenshotCapture() {
  const capture = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'agent-office-' + new Date().toISOString().slice(0, 19).replace(/:/g, '-') + '.png';
    link.href = (canvas as HTMLCanvasElement).toDataURL('image/png');
    link.click();
  };
  return (
    <button
      type="button"
      onClick={capture}
      title="Ekran görüntüsü al"
      aria-label="Ekran görüntüsü al"
      className="panel flex h-[38px] w-[38px] items-center justify-center text-[15px] hover:bg-white/8"
    >
      📷
    </button>
  );
}
