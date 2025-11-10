'use client';

import { useState } from 'react';
import axios from 'axios';

interface Track {
  name: string;
  notes: string;
  midiUrl?: string;
  pdfUrl?: string;
}

interface AnalysisResult {
  tracks: Track[];
  status: string;
  error?: string;
}

export default function Home() {
  const [inputType, setInputType] = useState<'youtube' | 'file'>('youtube');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [progress, setProgress] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setProgress('Начинаем анализ...');

    try {
      if (inputType === 'youtube') {
        setProgress('Загрузка аудио из YouTube...');
        const response = await axios.post('/api/analyze', {
          type: 'youtube',
          url: youtubeUrl,
        });
        setResult(response.data);
      } else {
        if (!file) {
          alert('Пожалуйста, выберите файл');
          setLoading(false);
          return;
        }

        setProgress('Загрузка файла...');
        const formData = new FormData();
        formData.append('file', file);

        const response = await axios.post('/api/analyze', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        setResult(response.data);
      }
      setProgress('Анализ завершен!');
    } catch (error: any) {
      console.error('Error:', error);
      setResult({
        tracks: [],
        status: 'error',
        error: error.response?.data?.error || 'Произошла ошибка при анализе',
      });
      setProgress('Ошибка при анализе');
    } finally {
      setLoading(false);
    }
  };

  const downloadMidi = (trackIndex: number) => {
    if (result?.tracks[trackIndex]?.midiUrl) {
      window.open(result.tracks[trackIndex].midiUrl, '_blank');
    }
  };

  const downloadPdf = (trackIndex: number) => {
    if (result?.tracks[trackIndex]?.pdfUrl) {
      window.open(result.tracks[trackIndex].pdfUrl, '_blank');
    }
  };

  return (
    <main className="min-h-screen p-8 bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2 text-blue-900">
          🎵 Анализ Аудио Композиций
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Разделение на дорожки и конвертация в ноты
        </p>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Тип входных данных
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setInputType('youtube')}
                  className={`px-4 py-2 rounded-lg ${
                    inputType === 'youtube'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  YouTube
                </button>
                <button
                  type="button"
                  onClick={() => setInputType('file')}
                  className={`px-4 py-2 rounded-lg ${
                    inputType === 'file'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  MP3 Файл
                </button>
              </div>
            </div>

            {inputType === 'youtube' ? (
              <div className="mb-6">
                <label
                  htmlFor="youtube"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Ссылка на YouTube
                </label>
                <input
                  id="youtube"
                  type="text"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            ) : (
              <div className="mb-6">
                <label
                  htmlFor="file"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  MP3 Файл
                </label>
                <input
                  id="file"
                  type="file"
                  accept="audio/mp3,audio/mpeg"
                  onChange={handleFileChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Анализируем...' : 'Анализировать'}
            </button>
          </form>

          {loading && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
                <p className="text-blue-900">{progress}</p>
              </div>
            </div>
          )}
        </div>

        {result && result.status === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800 font-semibold">Ошибка:</p>
            <p className="text-red-600">{result.error}</p>
          </div>
        )}

        {result && result.status === 'success' && result.tracks.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              Результаты анализа
            </h2>
            <p className="text-gray-600 mb-4">
              Обнаружено дорожек: {result.tracks.length}
            </p>

            <div className="space-y-6">
              {result.tracks.map((track, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <h3 className="text-xl font-semibold mb-2 text-gray-800">
                    {track.name}
                  </h3>

                  <div className="bg-gray-50 p-4 rounded-lg mb-4 overflow-x-auto">
                    <pre className="text-sm font-mono whitespace-pre-wrap">
                      {track.notes}
                    </pre>
                  </div>

                  <div className="flex gap-3">
                    {track.midiUrl && (
                      <button
                        onClick={() => downloadMidi(index)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        📥 Скачать MIDI
                      </button>
                    )}
                    {track.pdfUrl && (
                      <button
                        onClick={() => downloadPdf(index)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        📄 Скачать PDF
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
