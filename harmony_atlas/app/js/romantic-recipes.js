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
    },
    {
      id:'tragedy', title:'悲剧轮回与死亡圣咏', sourceTonic:'A', sourceMode:'minor',
      summary:'空八度开场，非解决德式增六在固定低音上轮回；大转小坍塌后进入死亡圣咏，最后以单音片断和原位小三和弦截断。',
      blocks:[
        {
          title:'空八度坠落', text:'大锣与空八度先坠落，三度缺席；主音在场，调式尚未确定。',
          chords:[]
        },
        {
          title:'轮回增六', text:'A♭7 依次悬置在 C 与 D 低音上，不作属解决；F7/A 按小三度移调，与前段形成长程呼应。',
          chords:[
            { offset:11, quality:'dom7', roman:'Ger+6/C', fn:'D', category:'aug6', bassOffset:3, bassLabel:'♭3' },
            { offset:11, quality:'dom7', roman:'Ger+6/D', fn:'D', category:'aug6', bassOffset:5, bassLabel:'4' },
            { offset:8, quality:'dom7', roman:'Ger+6/A', fn:'D', category:'aug6', bassOffset:0, bassLabel:'1' }
          ]
        },
        {
          title:'大转小坍塌', text:'全乐队大三和弦短暂燃起，随后只降三音，在同一条宿命节奏里坍塌为同主音小三和弦。',
          chords:[
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'borrowed' },
            { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic' }
          ]
        },
        {
          title:'死亡圣咏', text:'定音鼓长滚奏铺底；那不勒斯、小属、半减七与属七逐级压向主音，插入一次大调微光。',
          chords:[
            { offset:1, quality:'maj', roman:'N/A', fn:'S', category:'neapolitan', bassOffset:0, bassLabel:'1' },
            { offset:10, quality:'min', roman:'♭VII', fn:'S', category:'borrowed' },
            { offset:7, quality:'hdim7', roman:'vø7', fn:'D', category:'diatonic' },
            { offset:7, quality:'dom7b9', roman:'V7♭9', fn:'D', category:'diatonic' },
            { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'borrowed' },
            { offset:1, quality:'maj7', roman:'♭IImaj7/A', fn:'S', category:'neapolitan', bassOffset:0, bassLabel:'1' },
            { offset:5, quality:'maj', roman:'IV/A', fn:'S', category:'diatonic', bassOffset:0, bassLabel:'1' },
            { offset:1, quality:'maj7', roman:'♭IImaj7/D', fn:'S', category:'neapolitan', bassOffset:5, bassLabel:'4' },
            { offset:10, quality:'min', roman:'♭VII/D', fn:'S', category:'borrowed', bassOffset:5, bassLabel:'4' },
            { offset:5, quality:'min', roman:'iv', fn:'S', category:'diatonic' }
          ]
        },
        {
          title:'微光与截断', text:'A 与 Asus4 短暂回光后熄灭为长 Am；单音 [A]、[A–E]、[C] 依次撤离，最后由 ff 主和弦截断。',
          chords:[
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'borrowed' },
            { offset:0, quality:'sus4', roman:'Isus4', fn:'T', category:'borrowed' },
            { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic', final:true }
          ]
        }
      ]
    },
    {
      id:'slowBridge', title:'慢板色彩变奏与单半音桥接', sourceTonic:'Eb', sourceMode:'major',
      summary:'属踏板共同音减七起，突切等音那不勒斯后由木管复调折返；两小节自然泛音切入 e 小调，再以单小节新里曼平推进入 C 大调。',
      blocks:[
        {
          title:'属踏板色彩变奏', text:'B♭ 属踏板保持，Adim7 借共同音进入，小主和弦、小下属与小七和弦依次换色。',
          chords:[
            { offset:6, quality:'dim7', roman:'Adim7/B♭', fn:'D', category:'chromatic', bassOffset:7, bassLabel:'5' },
            { offset:0, quality:'min', roman:'i/B♭', fn:'T', category:'borrowed', bassOffset:7, bassLabel:'5' },
            { offset:0, quality:'maj', roman:'I/B♭', fn:'T', category:'diatonic', bassOffset:7, bassLabel:'5' },
            { offset:5, quality:'min', roman:'iv/B♭', fn:'S', category:'borrowed', bassOffset:7, bassLabel:'5' },
            { offset:9, quality:'min7', roman:'vi7/B♭', fn:'T', category:'diatonic', bassOffset:7, bassLabel:'5' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' }
          ]
        },
        {
          title:'等音那不勒斯与折返', text:'fp 突切 E7/G♯ 后不作副属解决；木管复调沿 E♭m7、G♭、A♭m、Fm7♭5 与 B♭7 折回主调。',
          chords:[
            { offset:1, quality:'dom7', roman:'E7/G♯ = ♭II65', fn:'S', category:'neapolitan', bassOffset:5, bassLabel:'♯2' },
            { offset:0, quality:'min7', roman:'i7/B♭', fn:'T', category:'borrowed', bassOffset:7, bassLabel:'5' },
            { offset:8, quality:'maj', roman:'♭III', fn:'C', category:'borrowed' },
            { offset:5, quality:'min', roman:'iv', fn:'S', category:'borrowed' },
            { offset:2, quality:'hdim7', roman:'iiø65', fn:'S', category:'diatonic', bassOffset:8, bassLabel:'♭6' },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' }
          ]
        },
        {
          title:'自然泛音桥', text:'只留两小节 [G]。E♭ 的大三音与 e 小调的三音同音，记谱不变即可切入 e 小调。',
          chords:[]
        },
        {
          title:'单小节新里曼平推', text:'3/2 拍内 G5 保持，其余四声部各移动半音，Am7♭5/B♭ 经 A♭m/D♭ 一小时内进入 C。',
          chords:[
            { offset:6, quality:'hdim7', roman:'Am7♭5/B♭', fn:'S', category:'chromatic', bassOffset:7, bassLabel:'♭7' },
            { offset:8, quality:'min', roman:'A♭m/D♭', fn:'S', category:'chromaticMediant', bassOffset:1, bassLabel:'♭2' },
            { offset:9, quality:'maj', roman:'I/C', fn:'T', category:'chromaticMediant', localKeyOffset:9, localMode:'major' }
          ]
        },
        {
          title:'非属归主与渐隐', text:'绕开 B♭7，以 C♭maj7 直接归 E♭；尾声停在 E♭add9 后收为原位主和弦。',
          chords:[
            { offset:11, quality:'maj7', roman:'C♭maj7', fn:'S', category:'borrowed' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
            { offset:0, quality:'add9', roman:'Iadd9', fn:'T', category:'diatonic' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', final:true }
          ]
        }
      ]
    }
  ];

  return { RECIPES };
});
