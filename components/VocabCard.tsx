import React, { useEffect, useState } from 'react';
import { VocabItem, CardStyle, PrintSide } from '../types';

interface VocabCardProps {
  item: VocabItem;
  styleMode: CardStyle;
  printSide?: PrintSide; // 'front' | 'back' | 'full' (default)
  isPrintMode?: boolean;
}

// Component to render a single character with Red Radical / Blue Body
const HanziColorChar: React.FC<{ char: string; sizePx: number }> = ({ char, sizePx }) => {
  const [strokeData, setStrokeData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      const urls = [
        `https://cdn.jsdelivr.net/npm/hanzi-writer-data-traditional/${char}.json`,
        `https://cdn.jsdelivr.net/npm/hanzi-writer-data/${char}.json`
      ];

      for (const url of urls) {
        try {
          const res = await fetch(url);
          if (res.ok) {
            const data = await res.json();
            if (isMounted) {
              setStrokeData(data);
              setLoading(false);
            }
            return;
          }
        } catch (e) {
          // continue
        }
      }
      if (isMounted) setLoading(false);
    };

    fetchData();
    return () => { isMounted = false; };
  }, [char]);

  if (!strokeData) {
    return (
      <span 
        className="font-kaiti text-blue-600 inline-block text-center" 
        style={{ fontSize: `${sizePx * 0.8}px`, lineHeight: `${sizePx}px`, width: `${sizePx}px` }}
      >
        {char}
      </span>
    );
  }

  return (
    <svg 
      width={sizePx} 
      height={sizePx} 
      viewBox="0 0 1024 1024" 
      className="inline-block"
      style={{ verticalAlign: 'middle', overflow: 'visible' }}
    >
      <g transform="scale(1, -1) translate(0, -900)">
        {strokeData.strokes.map((d: string, i: number) => {
          const isRadical = strokeData.radStrokes && strokeData.radStrokes.includes(i);
          return (
            <path 
              key={i} 
              d={d} 
              fill={isRadical ? '#dc2626' : '#2563eb'} 
            />
          );
        })}
      </g>
    </svg>
  );
};

export const VocabCard: React.FC<VocabCardProps> = ({ item, styleMode, printSide = 'full', isPrintMode = false }) => {
  const isSingleChar = item.word.length === 1;

  // Grid background SVG (Tian Zi Ge)
  const TianZiGe = () => (
    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20 z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
      <rect x="0" y="0" width="100" height="100" fill="none" stroke="#dc2626" strokeWidth="1" />
      <line x1="0" y1="0" x2="100" y2="100" stroke="#dc2626" strokeWidth="0.5" strokeDasharray="2,2" />
      <line x1="100" y1="0" x2="0" y2="100" stroke="#dc2626" strokeWidth="0.5" strokeDasharray="2,2" />
      <line x1="50" y1="0" x2="50" y2="100" stroke="#dc2626" strokeWidth="0.5" strokeDasharray="2,2" />
      <line x1="0" y1="50" x2="100" y2="50" stroke="#dc2626" strokeWidth="0.5" strokeDasharray="2,2" />
    </svg>
  );

  // Standard Container Styles
  const containerClasses = isPrintMode 
    ? "bg-white relative flex flex-col items-center overflow-hidden w-full h-full"
    : "bg-white rounded-xl shadow-lg border border-slate-100 p-6 relative flex flex-col items-center justify-between transition-transform hover:scale-[1.02] duration-300 aspect-[3/4]";

  // --- FRONT SIDE (Character + Example Words) ---
  if (printSide === 'front') {
    const isFourChar = item.word.length === 4;
    
    return (
      <div className={`${containerClasses} p-2 justify-between`}>
         {/* Main Content (Characters) - Flex container centering */}
         <div className="flex-1 w-full flex flex-col items-center justify-center relative">
            
            <div className="flex items-center justify-center w-full">
              {isFourChar ? (
                // --- 2x2 Grid for 4-character Idioms ---
                <div className="grid grid-cols-2 gap-1">
                  {item.word.split('').map((char, idx) => (
                    <div 
                      key={`${item.id}-${idx}`} 
                      className="relative flex items-center justify-center" 
                      style={{ width: 80, height: 80 }}
                    >
                      {styleMode === CardStyle.GRID && (
                        <div className="absolute inset-0">
                          <TianZiGe />
                        </div>
                      )}
                      <div className="z-10 relative">
                        <HanziColorChar char={char} sizePx={70} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                // --- Standard Row Layout (1, 2, 3 chars) ---
                <div className="flex items-center justify-center gap-1">
                   {item.word.split('').map((char, idx) => {
                      const sizePx = isSingleChar ? 160 : (item.word.length === 2 ? 110 : 70);
                      const boxSize = isSingleChar ? 170 : (item.word.length === 2 ? 120 : 80);

                      return (
                        <div 
                          key={`${item.id}-${idx}`} 
                          className="relative flex items-center justify-center"
                          style={styleMode === CardStyle.GRID ? { width: boxSize, height: boxSize } : {}}
                        >
                           {styleMode === CardStyle.GRID && (
                             <div className="absolute inset-0">
                               <TianZiGe />
                             </div>
                           )}
                           <div className="z-10 relative">
                              <HanziColorChar char={char} sizePx={sizePx} />
                           </div>
                        </div>
                      );
                   })}
                </div>
              )}
            </div>
         </div>

         {/* Example Words / Related Words at Bottom of Front Card */}
         {item.related && (
           <div className="w-full text-center pb-4">
             <p className="text-xl font-kaiti font-bold text-slate-700">
               {item.related}
             </p>
           </div>
         )}
         
         {/* Subtle ID watermark */}
         <div className="absolute bottom-0.5 right-1 text-[8px] text-slate-200 font-mono">
           {item.id.split('-').pop()} 
         </div>
      </div>
    );
  }

  // --- BACK SIDE (Info Only) ---
  if (printSide === 'back') {
    // Dynamic Font Sizing for Pinyin
    let pinyinClass = "text-3xl";
    if (item.pinyin.length > 15) pinyinClass = "text-xl";
    else if (item.pinyin.length > 10) pinyinClass = "text-2xl";

    // 4-Character Pinyin Split Logic (Up 2, Down 2)
    const isFourChar = item.word.length === 4;
    const pinyinParts = item.pinyin.split(' ');
    // Allow split if exactly 4 parts found
    const canSplit2x2 = isFourChar && pinyinParts.length === 4;

    return (
      <div className={`${containerClasses} px-4 py-2`}>
        <div className="flex flex-col items-center justify-center h-full w-full space-y-3">
          
          {/* Pinyin */}
          <div className="text-center">
            {canSplit2x2 ? (
              <div className="flex flex-col items-center justify-center space-y-1">
                <p className="text-2xl font-kaiti font-bold text-blue-600 tracking-wider whitespace-nowrap">
                  {pinyinParts[0]} {pinyinParts[1]}
                </p>
                <p className="text-2xl font-kaiti font-bold text-blue-600 tracking-wider whitespace-nowrap">
                  {pinyinParts[2]} {pinyinParts[3]}
                </p>
              </div>
            ) : (
              <p className={`${pinyinClass} font-kaiti font-bold text-blue-600 tracking-wider`}>
                {item.pinyin}
              </p>
            )}
          </div>

          {/* Definition */}
          <div className="bg-yellow-50/50 px-3 py-2 rounded-lg text-center w-full border border-yellow-100">
            <p className="text-xl text-slate-900 font-kaiti font-bold leading-snug">
              {item.definition}
            </p>
          </div>

          {/* Sentence */}
          <div className="w-full text-center pt-1 px-1">
             <p className="text-base leading-relaxed font-kaiti text-slate-700 text-balance">
               {item.sentence}
             </p>
          </div>
        </div>
      </div>
    );
  }

  // --- FULL CARD (Screen Mode) ---
  const charSizePx = isSingleChar ? 180 : (item.word.length === 2 ? 130 : 90);

  return (
    <div className={`${containerClasses} w-full max-w-[340px] mx-auto overflow-hidden`}>
      <div className="z-10 w-full text-center mb-1">
        <p className="text-4xl font-kaiti font-bold text-blue-600 tracking-wider">
          {item.pinyin}
        </p>
      </div>

      <div className={`relative flex items-center justify-center w-full my-2 flex-grow ${styleMode === CardStyle.GRID ? 'aspect-square' : ''}`}>
        {styleMode === CardStyle.GRID && <TianZiGe />}
        <div className={`z-10 flex items-center justify-center gap-1 leading-none select-none drop-shadow-sm`}>
           {item.word.split('').map((char, idx) => (
             <HanziColorChar key={`${item.id}-${idx}`} char={char} sizePx={charSizePx} />
           ))}
        </div>
      </div>

      <div className="z-10 w-full text-center space-y-2 mt-2">
        {item.related && (
          <p className="text-2xl text-slate-500 font-kaiti font-medium">
            {item.related}
          </p>
        )}
        <div className="bg-yellow-50/80 rounded-full inline-block px-4 py-1.5">
          <p className="text-2xl text-slate-800 font-kaiti font-bold">
            {item.definition}
          </p>
        </div>
      </div>

      <div className="z-10 w-full border-t-2 border-slate-100 mt-4 pt-3">
        <p className="text-2xl leading-relaxed font-kaiti text-slate-700 text-center text-balance">
           {item.sentence}
        </p>
      </div>
    </div>
  );
};