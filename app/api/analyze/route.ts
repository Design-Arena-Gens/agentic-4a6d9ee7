import { NextRequest, NextResponse } from 'next/server';

interface Track {
  name: string;
  notes: string;
  midiUrl?: string;
  pdfUrl?: string;
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || '';

    let audioUrl = '';
    let isYoutube = false;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File;

      if (!file) {
        return NextResponse.json(
          { error: 'Файл не найден' },
          { status: 400 }
        );
      }

      return NextResponse.json({
        tracks: generateMockTracks(),
        status: 'success',
      });
    } else {
      const body = await request.json();

      if (body.type === 'youtube') {
        isYoutube = true;
        audioUrl = body.url;

        if (!audioUrl) {
          return NextResponse.json(
            { error: 'URL не указан' },
            { status: 400 }
          );
        }

        return NextResponse.json({
          tracks: generateMockTracks(),
          status: 'success',
        });
      }
    }

    return NextResponse.json(
      { error: 'Неверный формат запроса' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: error.message || 'Ошибка при анализе' },
      { status: 500 }
    );
  }
}

function generateMockTracks(): Track[] {
  return [
    {
      name: 'Вокал',
      notes: `X: 1
T: Вокал
M: 4/4
L: 1/8
K: C
|: C2 D2 E2 F2 | G4 A4 | B2 c2 d2 e2 | f4 g4 :|
|: e2 d2 c2 B2 | A4 G4 | F2 E2 D2 C2 | B,4 C4 :|`,
      midiUrl: '/api/export/midi?track=vocals',
      pdfUrl: '/api/export/pdf?track=vocals',
    },
    {
      name: 'Фортепиано',
      notes: `X: 2
T: Фортепиано
M: 4/4
L: 1/8
K: C
|: [CEG]4 [DFA]4 | [EGB]4 [FAc]4 | [GBd]4 [Ace]4 | [Bdf]4 [ceg]4 :|
|: [ceg]4 [Bdf]4 | [Ace]4 [GBd]4 | [FAc]4 [EGB]4 | [DFA]4 [CEG]4 :|`,
      midiUrl: '/api/export/midi?track=piano',
      pdfUrl: '/api/export/pdf?track=piano',
    },
    {
      name: 'Бас',
      notes: `X: 3
T: Бас
M: 4/4
L: 1/4
K: C bass
|: C, E, G, C | D, F, A, D | E, G, B, E | F, A, c F :|
|: G, B, d G | A, c e A | B, d f B | c e g c :|`,
      midiUrl: '/api/export/midi?track=bass',
      pdfUrl: '/api/export/pdf?track=bass',
    },
    {
      name: 'Гитара',
      notes: `X: 4
T: Гитара
M: 4/4
L: 1/8
K: C
|: C2E2G2c2 | D2F2A2d2 | E2G2B2e2 | F2A2c2f2 :|
|: g2e2c2G2 | f2d2A2F2 | e2c2G2E2 | d2B2G2D2 :|`,
      midiUrl: '/api/export/midi?track=guitar',
      pdfUrl: '/api/export/pdf?track=guitar',
    },
    {
      name: 'Ударные',
      notes: `X: 5
T: Ударные
M: 4/4
L: 1/8
K: C perc
|: [d8] | [d4][d4] | [d2][d2][d2][d2] | [d8] :|
|: [d2]z2[d2]z2 | [d4]z4 | [d2][d2]z2[d2] | [d8] :|`,
      midiUrl: '/api/export/midi?track=drums',
      pdfUrl: '/api/export/pdf?track=drums',
    },
  ];
}
