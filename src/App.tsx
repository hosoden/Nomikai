import { useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { CampAnalysisResponse } from './types';
import { analyzeCampImage } from './services/gemini';
import { normalizeAnalysisItems } from './utils/analysis';
import { compressImageFile } from './utils/imageCompression';

const inputIds = {
  camera: 'photo-capture',
  library: 'photo-library',
};

const loadingMessages = [
  '乾杯の一体感を審査中...',
  '会場の熱気を集計中...',
  '料理の主役度を調査中...',
  '集合写真の結束力を確認中...',
  '日頃の段取り力を写真から推理中...',
  '今年もお疲れさま度を算出中...',
  '宴会の名脇役を捜索中...',
  '真面目な審査員が資料を作成中...',
  '忘年会の伝説度を判定中...'
];

// Base64 Data URL を Blob に変換するヘルパー関数
function dataURLtoBlob(dataurl: string): Blob {
  const arr = dataurl.split(',');
  const mimeMatch = arr[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

function App() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [result, setResult] = useState<CampAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasStarted, setHasStarted] = useState(false);
  const [hasSeenIntro, setHasSeenIntro] = useState(false);

  const previewUrl = useMemo(() => selectedImage, [selectedImage]);
  const displayItems = useMemo(() => normalizeAnalysisItems(result?.items), [result?.items]);
  const deviationValue = Math.min(
    75,
    Math.max(35, result?.photoDeviation ?? result?.campDeviation ?? 55),
  );

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('画像ファイルのみアップロードできます。');
      event.target.value = '';
      return;
    }

    try {
      const compressedDataUrl = await compressImageFile(file, { maxWidth: 640, quality: 0.75 });
      setSelectedImage(compressedDataUrl);
      setSelectedFileName(file.name);
      setError('');
      setResult(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : '画像の処理に失敗しました。');
      event.target.value = '';
      setSelectedImage(null);
      setSelectedFileName('');
      setResult(null);
    }
  };

  const handleSubmit = async () => {
    if (!selectedImage) {
      setError('写真を選択してください。');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const analysis = await analyzeCampImage(selectedImage);
      setResult(analysis);
      setHasSeenIntro(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '診断に失敗しました。');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setSelectedFileName('');
    setResult(null);
    setError('');
    setLoading(false);
    setHasStarted(false);
  };

  const handleDownload = async () => {
    if (!selectedImage) return;

    try {
      const timeStamp = new Date().toISOString().replace(/[:.]/g, '-');
      const baseName = selectedFileName ? selectedFileName.replace(/\.[^/.]+$/, '') : 'photo';
      const fileName = `${baseName}_${timeStamp}.jpg`;

      const blob = dataURLtoBlob(selectedImage);
      const file = new File([blob], fileName, { type: 'image/jpeg' });

      // iOS Safari等のモバイル端末向け: Web Share API を使用
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: '写真を保存',
        });
        return;
      }

      // PC・その他のフォールバック処理
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      // ユーザーキャンセル（AbortError）以外のエラーを処理
      if (err instanceof Error && err.name !== 'AbortError') {
        setError('保存処理に失敗しました。長押し等で画像を保存してください。');
      }
    }
  };

  const introTitle = useMemo(() => {
    const specials = ['乾杯の一体感', '会場の熱気', '料理の魅力', '日頃の段取り力', '部内の結束力'];
    return specials[Math.floor(Math.random() * specials.length)];
  }, [hasSeenIntro]);

  return (
    <div className="app-shell">
      <main className="app-card">
        <header className="hero">
          <p className="eyebrow">📸 NOMISCORE</p>
          <h1>忘年会写真 審査委員会</h1>
          <p className="hero-copy">
            {result
              ? 'アップロードした写真の評価結果です。'
              : 'アップロードした写真を評価します。'}
          </p>
        </header>

        {!selectedImage && !result && !loading && !hasStarted && (
          <section className="panel start-panel">
            <div className="start-card">
              <p className="eyebrow">　</p>
              <h2>あなたの1枚をアップロードしてください。</h2>
              <p className="hero-copy">注意：無料サイトで運用しているので、撮影した写真は保存されません。</p>
            </div>
            <button className="primary-button" onClick={() => setHasStarted(true)}>START</button>
          </section>
        )}

        {!selectedImage && !result && !loading && hasStarted && (
          <section className="panel">
            <div className="upload-grid">
              <label className="upload-box" htmlFor={inputIds.camera}>
                <span className="upload-icon">📸</span>
                <span className="upload-label">写真を撮る</span>
                <span className="upload-help">カメラを起動してすぐ撮影</span>
                <input id={inputIds.camera} type="file" accept="image/*" capture="environment" onChange={handleFileChange} />
              </label>
              <label className="upload-box" htmlFor={inputIds.library}>
                <span className="upload-icon">🖼️</span>
                <span className="upload-label">写真を選ぶ</span>
                <span className="upload-help">ライブラリやPCの画像を選択</span>
                <input id={inputIds.library} type="file" accept="image/*" onChange={handleFileChange} />
              </label>
            </div>
            <button className="primary-button" onClick={handleSubmit} disabled={!selectedImage}>
              忘年会写真を審査
            </button>
          </section>
        )}

        {selectedImage && !loading && !result && (
          <section className="panel">
            <div className="preview-card">
              {previewUrl && <img src={previewUrl} alt="選択した写真" className="preview-image" />}
              <div className="preview-meta">
                <p>{selectedFileName || '撮影した写真'}</p>
                <button className="secondary-button" onClick={handleReset}>やり直す</button>
              </div>
            </div>
            <button className="primary-button" onClick={handleSubmit}>📷 忘年会写真を審査</button>
          </section>
        )}

        {loading && (
          <section className="panel loading-panel">
            <div className="loading-orb">✨</div>
            <p className="loading-step">{loadingMessages[Math.floor(Math.random() * loadingMessages.length)]}</p>
            <div className="loading-dots" aria-label="loading">
              <span />
              <span />
              <span />
            </div>
          </section>
        )}

        {!loading && result && (
          <section className="panel result-panel">
            {!hasSeenIntro && (
              <div className="intro-card">
                <p>AI写真解析システム</p>
                <h3>起動しました</h3>
                <p className="intro-remark">なるほど……</p>
                <p className="intro-remark">今日はどんな要素が主役なのか見えてきました。</p>
                <div className="intro-main">今日の主役<br />{introTitle}</div>
              </div>
            )}
            <div className="result-header">
              <p className="eyebrow">忘年会写真審査委員会</p>
              <h2>{result.title}</h2>
              <p className="result-rank">{result.rank}</p>
            </div>
            <div className="metrics-grid">
              <div className="metric-card">
                <span>主役</span>
                <strong>{result.mainCharacter}</strong>
              </div>
              <div className="metric-card">
                <span>忘年会 偏差値</span>
                <strong>{deviationValue}</strong>
              </div>
            </div>
            <div className="source-image-card">
              <div className="source-image-header">
                <p className="summary-title">評価対象の写真</p>
                <span>{selectedFileName || 'アップロード画像'}</span>
              </div>
              {previewUrl && <img src={previewUrl} alt="評価対象の写真" className="source-image" />}
            </div>
            <div className="summary-card">
              <p className="summary-title">総評</p>
              <p className="summary">{result.summary}</p>
            </div>
            <div className="items-list">
              {displayItems.map((item, index) => (
                <div className="item-card" key={`${item.name}-${index}`}>
                  <div className="item-topline">
                    <strong>{item.name}</strong>
                    <span>{item.score}</span>
                  </div>
                  <p>{item.comment}</p>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
              <button className="primary-button" onClick={handleDownload} style={{ flex: 1 }}>
                💾 写真を保存
              </button>
              <button className="secondary-button" onClick={handleReset} style={{ flex: 1 }}>
                🗑 クリア
              </button>
            </div>
          </section>
        )}

        {error && <p className="error-message">{error}</p>}
      </main>
    </div>
  );
}

export default App;