/* romantic-recipes.js - transposable non-looping progressions from the late-Romantic guide. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RomanticRecipes = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const RECIPES = [
    {
      id:'farewell', title:'抒情怀旧与告别', sourceTonic:'D', sourceMode:'major',
      summary:'属踏板起，延迟原位主和弦；低音下行后用同主音小下属与 ♭VI 截断。',
      blocks:[
        {
          title:'属踏板起', text:'主和弦先以转位与加音出现，低音停在属音。',
          chords:[
            { offset:0, quality:'maj7', roman:'Imaj7/A', fn:'T', category:'diatonic', inversion:2 },
            { offset:9, quality:'min7', roman:'vi7/A', fn:'T', category:'diatonic', inversion:3 },
            { offset:0, quality:'add9', roman:'Iadd9', fn:'T', category:'diatonic' }
          ]
        },
        {
          title:'低音下行', text:'低音按 D–C♯–B–A 下行，功能由低音线串联。',
          chords:[
            { offset:0, quality:'maj7', roman:'Imaj7', fn:'T', category:'diatonic' },
            { offset:1, quality:'hdim7', roman:'viiø7', fn:'D', category:'diatonic' },
            { offset:5, quality:'maj', roman:'IV6', fn:'S', category:'diatonic', inversion:1 },
            { offset:9, quality:'min7', roman:'vi7/A', fn:'T', category:'diatonic', inversion:3 },
            { offset:7, quality:'dom7', roman:'V7/G', fn:'D', category:'diatonic', inversion:3 },
            { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', inversion:2 }
          ]
        },
        {
          title:'小下属与截断', text:'小下属压低主音回归，随后用 ♭VI 把刚落下的主和弦截断。',
          chords:[
            { offset:5, quality:'min', roman:'iv/A', fn:'S', category:'borrowed', bassOffset:7, bassLabel:'5' },
            { offset:2, quality:'min7', roman:'ii7', fn:'S', category:'diatonic' },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' },
            { offset:8, quality:'maj', roman:'♭VI', fn:'S', category:'borrowed' },
            { offset:7, quality:'dom7b9', roman:'V7♭9/♭VI', fn:'D', category:'secondary', bassOffset:8, bassLabel:'♭6' },
            { offset:5, quality:'min', roman:'iv/A', fn:'S', category:'borrowed', bassOffset:7, bassLabel:'5' },
            { offset:0, quality:'min', roman:'i', fn:'T', category:'borrowed' }
          ]
        }
      ]
    },
    {
      id:'prayer', title:'圣洁祈祷与光晕变格', sourceTonic:'Eb', sourceMode:'major',
      summary:'主踏板保持低音，上方做六和弦、大七与共同音减七；最后用等音翻转升半音远转。',
      blocks:[
        {
          title:'主踏板', text:'低音保持主音，上方连续换用双解与变格色彩。',
          chords:[
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
            { offset:9, quality:'min7', roman:'vi7/I = I6', fn:'T', category:'diatonic', inversion:1 },
            { offset:0, quality:'maj7', roman:'Imaj7 = iii/1', fn:'T', category:'diatonic' },
            { offset:6, quality:'dim7', roman:'CT°7/I', fn:'D', category:'secondary', bassOffset:0, bassLabel:'1' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
            { offset:5, quality:'maj', roman:'IV64', fn:'S', category:'diatonic', inversion:2 },
            { offset:5, quality:'maj7', roman:'IVmaj7', fn:'S', category:'diatonic', inversion:2 },
            { offset:2, quality:'min7', roman:'ii65 = IV6', fn:'S', category:'diatonic', inversion:1 }
          ]
        },
        {
          title:'等音升华', text:'法国增六埋下 E 音，长音 C♭ 等音改写为 B，进入升半音的 E 大调。',
          chords:[
            { offset:7, quality:'dom7b5', roman:'Fr+6', fn:'D', category:'aug6', bassOffset:1, bassLabel:'♭2' },
            { offset:8, quality:'dom7', roman:'V7/E', fn:'D', category:'aug6', localKeyOffset:1, localMode:'major' },
            { offset:1, quality:'maj', roman:'I', fn:'T', category:'diatonic', localKeyOffset:1, localMode:'major' }
          ]
        }
      ]
    },
    {
      id:'epic', title:'史诗高潮与巨型属踏板', sourceTonic:'Eb', sourceMode:'major',
      summary:'属低音长时间保持，上方不断加厚到九音与半减七；低音随后半音爬升，最后才进入原位主和弦。',
      blocks:[
        {
          title:'属踏板死锁', text:'低音停在 B♭，上方从 I64 换到 V9sus4、V11、V13sus4、半减七与属七。',
          chords:[
            { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', bassOffset:7, bassLabel:'5' },
            { offset:2, quality:'min7', roman:'V9sus4', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
            { offset:5, quality:'maj', roman:'V11', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
            { offset:5, quality:'maj9', roman:'V13sus4', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
            { offset:6, quality:'hdim7', roman:'viiø7/V', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
            { offset:7, quality:'sus4', roman:'V7sus4', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' }
          ]
        },
        {
          title:'低音爬升', text:'低音按 E–F–G–A♭–A–B♭ 上升，减七、半减七与属七交替，目标主和弦留在末端。',
          chords:[
            { offset:1, quality:'dim7', roman:'♯I°7', fn:'D', category:'chromatic', bassOffset:1, bassLabel:'♯1' },
            { offset:10, quality:'min', roman:'v6', fn:'D', category:'diatonic', bassOffset:5, bassLabel:'2' },
            { offset:9, quality:'dom7', roman:'V7/vi', fn:'D', category:'secondary', bassOffset:7, bassLabel:'3' },
            { offset:8, quality:'maj', roman:'♭VI', fn:'S', category:'borrowed', bassOffset:8, bassLabel:'♭6' },
            { offset:6, quality:'hdim7', roman:'viiø7', fn:'D', category:'diatonic', bassOffset:6, bassLabel:'♯4' },
            { offset:6, quality:'dim7', roman:'vii°7', fn:'D', category:'diatonic', bassOffset:6, bassLabel:'♯4' },
            { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', bassOffset:7, bassLabel:'5' },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', bassOffset:0, bassLabel:'1', final:true }
          ]
        }
      ]
    },
    {
      id:'crisis', title:'悲壮危机与冲突崩塌', sourceTonic:'D', sourceMode:'minor',
      summary:'半减七长时间悬停，低音长下行串联小下属、增六与降五属七；末段用固定 F 低音撞击减七与那不勒斯大七。',
      blocks:[
        {
          title:'悬停开局', text:'Gø7 停住数小节，主音缺席；随后直接砸入 F 小调和弦。',
          chords:[
            { offset:5, quality:'hdim7', roman:'ivø7', fn:'S', category:'diatonic', bassOffset:5, bassLabel:'4' },
            { offset:3, quality:'min', roman:'♭III', fn:'C', category:'borrowed', bassOffset:3, bassLabel:'♭3' },
            { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic', bassOffset:0, bassLabel:'1' }
          ]
        },
        {
          title:'悲剧长下行', text:'低音 D–C–B♭–A♭–G–E♭–D 连续下降，功能频繁变化而方向不变。',
          chords:[
            { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic', bassOffset:0, bassLabel:'1' },
            { offset:0, quality:'min7', roman:'i42', fn:'T', category:'diatonic', bassOffset:10, bassLabel:'♭7' },
            { offset:10, quality:'maj', roman:'♭VI', fn:'S', category:'borrowed', bassOffset:10, bassLabel:'♭6' },
            { offset:10, quality:'dom7', roman:'Ger+6', fn:'D', category:'aug6', bassOffset:8, bassLabel:'♭5' },
            { offset:5, quality:'min', roman:'iv', fn:'S', category:'diatonic', bassOffset:5, bassLabel:'4' },
            { offset:7, quality:'dom7b5', roman:'V7♭5/♭2', fn:'D', category:'aug6', bassOffset:3, bassLabel:'♭2' },
            { offset:0, quality:'mMaj7', roman:'imaj7', fn:'T', category:'borrowed', bassOffset:0, bassLabel:'1' }
          ]
        },
        {
          title:'固定低音撞击', text:'F 低音保持，E°7 与 G♭maj7 依次压在上面；最后撤掉和声，只留定音鼓滚奏。',
          chords:[
            { offset:3, quality:'maj', roman:'♭III/F', fn:'C', category:'borrowed', bassOffset:3, bassLabel:'1' },
            { offset:1, quality:'dim7', roman:'E°7/F', fn:'D', category:'chromatic', bassOffset:3, bassLabel:'1' },
            { offset:4, quality:'maj7', roman:'G♭maj7/F', fn:'S', category:'neapolitan', bassOffset:3, bassLabel:'1' }
          ]
        }
      ]
    },
    {
      id:'heroic', title:'英雄进行曲与戏剧跃迁', sourceTonic:'F', sourceMode:'minor',
      summary:'方整小调主题被半音平行七和弦撕开，低音爬升进入大调；阻碍进行后连续切到三全音与三度远区。',
      blocks:[
        {
          title:'主题确立', text:'F 小调主和弦与属和弦交替，先建立紧凑的进行曲骨架。',
          chords:[
            { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic', bassOffset:0, bassLabel:'1' },
            { offset:7, quality:'maj', roman:'V', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
            { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic', bassOffset:0, bassLabel:'1' }
          ]
        },
        {
          title:'半音七和弦', text:'七和弦按 Fm7–Em7–Gø7–C7♭5 平行滑移，功能和声暂时让位给半音声部。',
          chords:[
            { offset:0, quality:'min7', roman:'i7', fn:'T', category:'diatonic', bassOffset:0, bassLabel:'1' },
            { offset:11, quality:'min7', roman:'vii7', fn:'C', category:'chromatic', bassOffset:11, bassLabel:'♭2' },
            { offset:2, quality:'hdim7', roman:'iiø7', fn:'S', category:'diatonic', bassOffset:2, bassLabel:'2' },
            { offset:7, quality:'dom7b5', roman:'V7♭5', fn:'D', category:'chromatic', bassOffset:7, bassLabel:'5' }
          ]
        },
        {
          title:'低音推入大调', text:'G♭ 大三和弦压在 F 低音上，低音按 A♭–A–B♭–B 上行，进入 F 大调。',
          chords:[
            { offset:1, quality:'maj', roman:'♭II/F', fn:'S', category:'neapolitan', bassOffset:0, bassLabel:'1' },
            { offset:8, quality:'maj', roman:'♭III', fn:'C', category:'borrowed', bassOffset:8, bassLabel:'♭3' },
            { offset:9, quality:'dim', roman:'♯IV°', fn:'C', category:'chromatic', bassOffset:9, bassLabel:'♯4' },
            { offset:10, quality:'maj', roman:'♭VII', fn:'C', category:'borrowed', bassOffset:10, bassLabel:'♭7' },
            { offset:11, quality:'dim', roman:'vii°', fn:'D', category:'chromatic', bassOffset:11, bassLabel:'7' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', bassOffset:0, bassLabel:'1' }
          ]
        },
        {
          title:'阻碍与远调', text:'Dm/F 把刚建立的大调主音截断，随后 A、F♯ 小调与 E♭ 连续对置。',
          chords:[
            { offset:2, quality:'min', roman:'vi/F', fn:'T', category:'diatonic', bassOffset:0, bassLabel:'1' },
            { offset:4, quality:'maj', roman:'III', fn:'C', category:'chromaticMediant', bassOffset:4, bassLabel:'3' },
            { offset:6, quality:'min', roman:'♯iv', fn:'C', category:'chromaticMediant', bassOffset:6, bassLabel:'♯4' },
            { offset:10, quality:'maj', roman:'♭VII', fn:'C', category:'chromaticMediant', bassOffset:10, bassLabel:'♭7' }
          ]
        }
      ]
    },
    {
      id:'mystery', title:'幽暗悬疑与奇幻虚空', sourceTonic:'G', sourceMode:'major',
      summary:'固定 G 低音与非功能三和弦滑移制造漂浮，随后抽到二声部半音线；空五度屏息后切入 G♭ 圣咏。',
      blocks:[
        {
          title:'空五度铺底', text:'C 与 G 先形成空五度，三度缺席，调式与功能都不确定。',
          chords:[]
        },
        {
          title:'固定低音滑移', text:'低音保持 G，上方三和弦按半音与三度移动；和声功能被固定低音掩盖。',
          chords:[
            { offset:5, quality:'min', roman:'Cm/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
            { offset:11, quality:'maj', roman:'B/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
            { offset:9, quality:'min', roman:'Am/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
            { offset:6, quality:'maj', roman:'F♯/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
            { offset:2, quality:'min', roman:'Dm/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
            { offset:11, quality:'maj', roman:'B/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
            { offset:9, quality:'min', roman:'Am/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
            { offset:10, quality:'min', roman:'B♭m/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' }
          ]
        },
        {
          title:'二声部抽空', text:'撤掉完整和弦，只留两条半音线持续六小节，让固定低音的记忆逐渐消失。',
          chords:[]
        },
        {
          title:'空五度切入远调', text:'D♭ 与 A♭ 空五度屏息，随后直接进入 G♭ 大三和弦的圣咏织体。',
          chords:[
            { offset:1, quality:'maj', roman:'I/G♭', fn:'T', category:'diatonic', localOffset:1, localMode:'major', bassOffset:1, bassLabel:'1' }
          ]
        }
      ]
    }
  ];

  return { RECIPES };
});
