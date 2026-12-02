/* romantic-devices.js - late-Romantic devices, bass lines, formal nodes, checks. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RomanticDevices = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DEVICES = [
    {
      id:'vi7', title:'vi7/1 = I6', formula:'小七和弦第一转位 = 大六和弦',
      principle:'Bm7 的四个音是 B D F♯ A，低音换成 D 后得到 D F♯ A B。功能听感从 vi7 变成带六度的主和弦，主音仍在低音。',
      examples:[
        { label:'vi7 叠主音低音', chords:[
          { offset:9, quality:'min7', roman:'vi7/1 = I6', fn:'T', category:'diatonic', bassOffset:0, bassLabel:'1' }
        ] }
      ]
    },
    {
      id:'iii7', title:'iii/1 = Imaj7', formula:'三级三和弦叠主音低音 = 大七和弦',
      principle:'E G B 叠在 C 上组成 C E G B。低音 C 与三级和弦共享三音、五音和七音，得到 Imaj7 的柔和大七色彩。',
      examples:[
        { label:'三级叠主音', chords:[
          { offset:0, quality:'maj7', roman:'iii/1 = Imaj7', fn:'T', category:'diatonic', bassOffset:0, bassLabel:'1' }
        ] }
      ]
    },
    {
      id:'ii65', title:'ii65 = IV6', formula:'二级七和弦第一转位 = 下属六和弦',
      principle:'Fm7/Ab 的音集是 Ab Cb Eb F，记作 Abm6；在同主音大调中同时承担 ii65 的下属倾向与 IV6 的稳定色彩。',
      examples:[
        { label:'二级七和弦第一转位', chords:[
          { offset:2, quality:'min7', roman:'ii65 = IV6', fn:'S', category:'diatonic', inversion:1, bassOffset:5, bassLabel:'6' }
        ] },
        { label:'半减七第一转位', chords:[
          { offset:5, quality:'hdim7', roman:'iiø65 = iv6', fn:'S', category:'diatonic', inversion:1, bassOffset:8, bassLabel:'♭6' }
        ] }
      ]
    },
    {
      id:'ct', title:'CT°7', formula:'vii°7/V 叠主低音，直接回主和弦',
      principle:'属的导音减七和弦包含导音、上主音、下属音和主音。把主音放在低音，增加半音吸引，解决时直接进入 I，跳过 V。',
      examples:[
        { label:'主踏板共同音减七', chords:[
          { offset:6, quality:'dim7', roman:'CT°7/I', fn:'D', category:'secondary', bassOffset:0, bassLabel:'1' },
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' }
        ] }
      ]
    },
    {
      id:'pedalChain', title:'属踏板复合延留链', formula:'V9sus4 → V11 → V13sus4 → viiø7/V → V7',
      principle:'低音固定为属音，上方和弦从挂四、九音、十一音、十三音加到半减七。低音锚点保持不变，张力由延伸音与和弦密度持续上升。',
      sourceTonic:'Eb', sourceMode:'major',
      examples:[
        { label:'B♭ 踏板八和弦', chords:[
          { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', bassOffset:7, bassLabel:'5' },
          { offset:2, quality:'min7', roman:'V9sus4', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
          { offset:5, quality:'maj', roman:'V11', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
          { offset:5, quality:'maj9', roman:'V13sus4', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
          { offset:6, quality:'hdim7', roman:'viiø7/V', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
          { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', bassOffset:0, bassLabel:'1', final:true }
        ] }
      ]
    },
    {
      id:'ger', title:'Ger+6 = V7', formula:'德国增六和弦与属七和弦等音同构',
      principle:'A♭ C E♭ F♯ 与 A♭ C E♭ G♭ 是同一组十二平均律音响。旧调把它听成 ♭6 低音上的增六，新调把它听成指向 D♭ 的 V7。',
      examples:[
        { label:'增六音响', chords:[
          { offset:8, quality:'dom7', roman:'Ger+6', fn:'D', category:'aug6', bassOffset:8, bassLabel:'♭6' }
        ] },
        { label:'等音改写为属七', chords:[
          { offset:8, quality:'dom7', roman:'V7 of ♭II', fn:'D', category:'secondary', bassOffset:8, bassLabel:'♭6' },
          { offset:1, quality:'maj', roman:'I of ♭II', fn:'T', category:'borrowed', localOffset:1, localMode:'major' }
        ] }
      ]
    },
    {
      id:'rotationalGer', title:'非解决轮回增六', formula:'A♭7/C → A♭7/D → F7/A',
      principle:'同一增六音响在固定低音上停留，不进入属和弦。它按小三度移调后仍是同一种张力，成为跨越大段落的悲剧地标。',
      sourceTonic:'A', sourceMode:'minor',
      examples:[
        { label:'固定低音轮回', chords:[
          { offset:11, quality:'dom7', roman:'Ger+6/C', fn:'D', category:'aug6', bassOffset:3, bassLabel:'♭3' },
          { offset:11, quality:'dom7', roman:'Ger+6/D', fn:'D', category:'aug6', bassOffset:5, bassLabel:'4' },
          { offset:8, quality:'dom7', roman:'Ger+6/A', fn:'D', category:'aug6', bassOffset:0, bassLabel:'1' }
        ] }
      ]
    },
    {
      id:'majorCollapse', title:'大转小坍塌动机', formula:'I → i',
      principle:'大三和弦在瞬时降低三音后变成同主音小三和弦。根音与五音不动，只有三度下行半音，明暗翻转因此像一次不可逆的坍塌。',
      sourceTonic:'A', sourceMode:'minor',
      examples:[
        { label:'大三和弦降三音', chords:[
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'borrowed' },
          { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic' }
        ] }
      ]
    },
    {
      id:'fr', title:'Fr+6 = V7♭5', formula:'法国增六与降五属七共用音集',
      principle:'B♭ D F♭ A♭ 中的 F♭ 等音为 E。它既以 ♭5 形成法国增六的张力，也可作为 B♭7♭5 直接指向 E 大调。',
      examples:[
        { label:'法国增六', chords:[
          { offset:7, quality:'dom7b5', roman:'Fr+6', fn:'D', category:'aug6', bassOffset:1, bassLabel:'♭2' }
        ] },
        { label:'等音进入升半音主调', chords:[
          { offset:7, quality:'dom7b5', roman:'V7♭5', fn:'D', category:'secondary', bassOffset:1, bassLabel:'♭2' },
          { offset:1, quality:'maj', roman:'I', fn:'T', category:'diatonic', localOffset:1, localMode:'major' }
        ] }
      ]
    },
    {
      id:'dimBridge', title:'减七四向等音桥', formula:'C♯°7 = E°7 = G°7 = B♭°7',
      principle:'四个减七和弦互为等音，任意一个都能被重写成另外三个根音。转调时只需改变记谱与解决目标，不需要准备新调属和弦。',
      examples:[
        { label:'减七指向四个半音邻域', chords:[
          { offset:1, quality:'dim7', roman:'♯I°7', fn:'D', category:'chromatic' },
          { offset:2, quality:'min', roman:'i of ♯I', fn:'T', category:'borrowed', localOffset:2, localMode:'minor' }
        ] },
        { label:'另一等音根音', chords:[
          { offset:4, quality:'dim7', roman:'♯III°7', fn:'D', category:'chromatic' },
          { offset:5, quality:'min', roman:'i of ♯III', fn:'T', category:'borrowed', localOffset:5, localMode:'minor' }
        ] }
      ]
    },
    {
      id:'borrowed', title:'同主音借用', formula:'♭VI / ♭III / ♭VII / iv / N / iiø7',
      principle:'保持主音，改变三度、六度或七度，调式变暗；下属小和弦与那不勒斯把半音下压放在下属功能上。',
      examples:[
        { label:'♭VI', chords:[{ offset:8, quality:'maj', roman:'♭VI', fn:'S', category:'borrowed' }] },
        { label:'♭III', chords:[{ offset:3, quality:'maj', roman:'♭III', fn:'C', category:'borrowed' }] },
        { label:'♭VII', chords:[{ offset:10, quality:'maj', roman:'♭VII', fn:'D', category:'borrowed' }] },
        { label:'iv', chords:[{ offset:5, quality:'min', roman:'iv', fn:'S', category:'borrowed' }] },
        { label:'N', chords:[{ offset:1, quality:'maj', roman:'N = ♭II', fn:'S', category:'neapolitan' }] },
        { label:'iiø7', chords:[{ offset:2, quality:'hdim7', roman:'iiø7', fn:'S', category:'borrowed' }] },
        { label:'I64 遭 N 刺穿', chords:[
          { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', inversion:2 },
          { offset:1, quality:'maj', roman:'N/1', fn:'S', category:'neapolitan', bassOffset:0, bassLabel:'1' }
        ] }
      ]
    },
    {
      id:'minorMajor', title:'imaj7 与 ♭IImaj7/1', formula:'小大七与那不勒斯大七叠主低音',
      principle:'小大七在小三和弦上保留大七度，增三内核制造持续不安。那不勒斯大七叠主低音则同时保留主音锚点与 ♭2 的挤压。',
      examples:[
        { label:'imaj7', chords:[{ offset:0, quality:'mMaj7', roman:'imaj7', fn:'T', category:'borrowed' }] },
        { label:'♭IImaj7/1', chords:[{ offset:1, quality:'maj7', roman:'♭IImaj7/1', fn:'S', category:'neapolitan', bassOffset:0, bassLabel:'1' }] }
      ]
    },
    {
      id:'tritone', title:'三全音对置', formula:'I 与 ♯IV 两个大三和弦直接对撞',
      principle:'两个大三和弦的根音相距三全音，音集互补，没有功能预备。它适合留作全曲冲突顶点的一次极端调区切换。',
      examples:[
        { label:'主和弦与♯IV', chords:[
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
          { offset:6, quality:'maj', roman:'♯IV', fn:'C', category:'chromaticMediant' }
        ] }
      ]
    },
    {
      id:'foreignBass', title:'异低音摩擦与大七属悬置', formula:'Cmaj7/B / D/F → D7/F / Vmaj7',
      principle:'持续低音与上方和弦根音形成大二度或小二度挤压；低声部保持时，上层半音移动会产生高频摩擦。大七属和弦则把属功能的小七音换成大七音，保留解决方向却推迟直接落主。',
      sourceTonic:'C', sourceMode:'major',
      examples:[
        { label:'持续低音上的二度挤压', chords:[
          { offset:0, quality:'maj7', roman:'Imaj7/7', fn:'T', category:'chromatic', bassOffset:11, bassLabel:'7' },
          { offset:2, quality:'maj', roman:'ii/1', fn:'S', category:'diatonic', bassOffset:5, bassLabel:'4' },
          { offset:2, quality:'dom7', roman:'V4/2 of V', fn:'D', category:'secondary', bassOffset:5, bassLabel:'4' },
          { offset:10, quality:'maj', roman:'♭VII/6', fn:'S', category:'borrowed', bassOffset:9, bassLabel:'6' },
          { offset:10, quality:'maj7', roman:'♭VIImaj7/6', fn:'S', category:'borrowed', bassOffset:9, bassLabel:'6' }
        ] },
        { label:'大七属悬置', chords:[
          { offset:7, quality:'maj9', roman:'Vmaj9', fn:'D', category:'chromatic' },
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', final:true }
        ] }
      ]
    },
    {
      id:'neoBridge', title:'单小节新里曼半音平推', formula:'Am7♭5/B♭ → A♭m/D♭ → C',
      principle:'G5 泛音保持不动，其余声部各自只移动半音。单小节内声部距离极小，调性中心却从 E♭ 跨到 C；节拍写成 3/2，让三个和弦共享一次呼吸。',
      sourceTonic:'Eb', sourceMode:'major',
      examples:[
        { label:'3/2 拍平推进入 C', chords:[
          { offset:6, quality:'hdim7', roman:'Am7♭5/B♭', fn:'S', category:'chromatic', bassOffset:7, bassLabel:'♭7' },
          { offset:8, quality:'min', roman:'A♭m/D♭', fn:'S', category:'chromaticMediant', bassOffset:1, bassLabel:'♭2' },
          { offset:9, quality:'maj', roman:'I/C', fn:'T', category:'chromaticMediant', localKeyOffset:9, localMode:'major' }
        ] }
      ]
    },
    {
      id:'overtoneBridge', title:'单音泛音共同桥', formula:'E♭ 的三音 G = e 小调的三音 G',
      principle:'只保留高音 G 两小节，清空低音与其余声部，再让 e 小调以这个共同音落地。属准备被省略，新调仍然获得明确的三音定位。',
      sourceTonic:'Eb', sourceMode:'major',
      examples:[
        { label:'E♭ 直切 e 小调', chords:[
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
          { offset:1, quality:'min', roman:'i/e', fn:'T', category:'chromaticMediant', localKeyOffset:1, localMode:'minor' }
        ] }
      ]
    },
    {
      id:'nonDominantReturn', title:'非属中音归主', formula:'G7 → C/G → C♭maj7 → E♭',
      principle:'回归主调时完全绕开 B♭7。C♭maj7 与 E♭ 共享 G 和 B♭ 的听觉核心，低音从 G 经 C 到 C♭，以半音下行完成归主。',
      sourceTonic:'Eb', sourceMode:'major',
      examples:[
        { label:'绕开属七的归主', chords:[
          { offset:4, quality:'dom7', roman:'V7/VI', fn:'D', category:'secondary' },
          { offset:9, quality:'maj', roman:'VI64', fn:'T', category:'diatonic', bassOffset:4, bassLabel:'3' },
          { offset:11, quality:'maj7', roman:'♭VImaj7', fn:'S', category:'borrowed' },
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', final:true }
        ] },
        { label:'下中音直落主调', chords:[
          { offset:9, quality:'min7', roman:'vi7', fn:'T', category:'diatonic' },
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', final:true }
        ] }
      ]
    },
    {
      id:'slide', title:'固定低音非功能滑移', formula:'G 低音上的三和弦平行滑移',
      principle:'低音保持 G，上方三和弦按半音与三度移动，功能关系被固定低音掩盖。听者追踪低音锚点，同时感到和声色彩持续漂移。',
      sourceTonic:'G', sourceMode:'major',
      examples:[
        { label:'Cm–B–Am–F♯–Dm–B–Am–B♭m', chords:[
          { offset:5, quality:'min', roman:'Cm/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
          { offset:11, quality:'maj', roman:'B/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
          { offset:9, quality:'min', roman:'Am/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
          { offset:6, quality:'maj', roman:'F♯/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
          { offset:2, quality:'min', roman:'Dm/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
          { offset:11, quality:'maj', roman:'B/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
          { offset:9, quality:'min', roman:'Am/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
          { offset:10, quality:'min', roman:'B♭m/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' }
        ] }
      ]
    }
  ];

  const BASS_LINES = [
    {
      id:'tragic', title:'悲剧长下行', sourceTonic:'D', sourceMode:'minor',
      bass:'D–C–B♭–A♭–G–E♭–D',
      principle:'七个小节级的下行低音把主、属、下属和增六串成一条线。功能不断变化，低音方向保持单一，避免块状换和弦。',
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
      id:'ascent', title:'高潮半音爬升', sourceTonic:'Eb', sourceMode:'major',
      bass:'E–F–G–A♭–A–B♭',
      principle:'低音连续上行，和声从减七、半减七、属七走到主和弦的第二转位。每次换和弦只移动少量声部，张力随低音高度增加。',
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
    },
    {
      id:'wedge', title:'属踏板半音楔形', sourceTonic:'A', sourceMode:'minor',
      bass:'E 固定，高声部 C–C♯–D–D♯',
      principle:'低音固定在属音 E，高声部按半音上行，和弦从大七、属七、挂留式大三和弦推进到导音减七。张力由上方楔形累积，低音不移动。',
      chords:[
        { offset:3, quality:'maj7', roman:'♭IIImaj7/5', fn:'C', category:'borrowed', bassOffset:7, bassLabel:'5' },
        { offset:0, quality:'dom7', roman:'V7/5', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
        { offset:5, quality:'maj', roman:'IV/5', fn:'S', category:'borrowed', bassOffset:7, bassLabel:'5' },
        { offset:6, quality:'dim7', roman:'♯iv°7/5', fn:'D', category:'chromatic', bassOffset:7, bassLabel:'5' },
        { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', bassOffset:7, bassLabel:'5' },
        { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' },
        { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic', final:true }
      ]
    }
  ];

  const STRUCTURE_NODES = [
    {
      id:'opening', title:'开局四型', nodes:[
        { id:'shock', title:'不协和惊呼', text:'减七或半减七先出现，主音缺席，随后才被 V 或 i 确立。', chords:[
          { offset:11, quality:'dim7', roman:'vii°7', fn:'D', category:'chromatic' },
          { offset:0, quality:'min', roman:'i', fn:'T', category:'borrowed' }
        ] },
        { id:'dominantFade', title:'属持续渐变', text:'低音先钉在属音，上方逐层增加九音与挂四，主和弦延后。', chords:[
          { offset:0, quality:'maj7', roman:'Imaj7/5', fn:'T', category:'diatonic', bassOffset:7, bassLabel:'5' },
          { offset:9, quality:'min7', roman:'vi7/5', fn:'T', category:'diatonic', bassOffset:7, bassLabel:'5' },
          { offset:7, quality:'dom9sus4', roman:'V9sus4', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
          { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' }
        ] },
        { id:'tonicFull', title:'主踏板全奏', text:'全奏先落在主低音，用 IV 与大七维持运动，避免立即停顿。', chords:[
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
          { offset:5, quality:'maj', roman:'IV64', fn:'S', category:'diatonic', inversion:2 },
          { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' },
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' }
        ] },
        { id:'openFifth', title:'极弱空五度', text:'只保留根音与五音，撤掉三度，调式与功能暂时悬空。', chords:[] }
      ]
    },
    {
      id:'bridge', title:'跨段转调桥', nodes:[
        { id:'doublePivot', title:'双调枢纽踏板', text:'低音保持，上方和弦依次被两调解释，用踏板掩盖功能切换。', chords:[
          { offset:5, quality:'maj7', roman:'IVmaj7', fn:'S', category:'diatonic' },
          { offset:2, quality:'min7', roman:'ii65', fn:'S', category:'diatonic', inversion:1 },
          { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
        ] },
        { id:'enharmonicTone', title:'单音等音翻转', text:'长音 C♭ 保持不动，记谱改为 B，同一音变成 E 调属七的根音。', chords:[
          { offset:8, quality:'maj', roman:'♭VI 长音 C♭', fn:'C', category:'borrowed' },
          { offset:8, quality:'dom7', roman:'V7/E', fn:'D', category:'secondary', localOffset:1, localMode:'major' },
          { offset:1, quality:'maj', roman:'I/E', fn:'T', category:'diatonic', localOffset:1, localMode:'major' }
        ] },
        { id:'dimAugBridge', title:'减七或增六枢纽', text:'把同一音响重写为新调 V7 或 vii°7，再用半音解决确认新中心。', chords:[
          { offset:8, quality:'dom7', roman:'Ger+6', fn:'D', category:'aug6' },
          { offset:8, quality:'dom7', roman:'V7/♭II', fn:'D', category:'secondary' },
          { offset:1, quality:'maj', roman:'I/♭II', fn:'T', category:'diatonic', localOffset:1, localMode:'major' }
        ] },
        { id:'suspendedBridge', title:'无调心溶解桥', text:'撤掉纵向和弦，改用二至三声部半音线；新调进入前不出现旧调主和弦。', chords:[] },
        { id:'commonBass', title:'共同低音半音推入', text:'低音守住共同音，把三和弦加七音改成新调重属七，直接推回主调。', chords:[
          { offset:2, quality:'min7', roman:'ii7', fn:'S', category:'diatonic' },
          { offset:2, quality:'dom7', roman:'V7/V', fn:'D', category:'secondary' },
          { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
        ] },
        { id:'neoRiemannian', title:'单小节新里曼平推', text:'高声部保持 G5，三个和弦只让其余声部各移半音；一小节 3/2 拍直接跨入远关系调。', chords:[
          { offset:6, quality:'hdim7', roman:'Am7♭5/B♭', fn:'S', category:'chromatic', bassOffset:7, bassLabel:'♭7' },
          { offset:8, quality:'min', roman:'A♭m/D♭', fn:'S', category:'chromaticMediant', bassOffset:1, bassLabel:'♭2' },
          { offset:9, quality:'maj', roman:'I/C', fn:'T', category:'chromaticMediant', localKeyOffset:9, localMode:'major' }
        ] }
      ]
    },
    {
      id:'gate', title:'高潮前张力闸门', nodes:[
        { id:'generalRest', title:'全休止与气口', text:'所有声部同时停止，下一段从极低密度重新起势。', chords:[] },
        { id:'drumRoll', title:'打击乐渐强滚奏', text:'纵向和声撤空，只让滚奏增加密度，和声解决被延后。', chords:[] },
        { id:'tritoneLock', title:'三全音或半减七死锁', text:'同一不协和音程持续数小节，不解决，直到高潮入口才移动。', chords:[
          { offset:2, quality:'hdim7', roman:'iiø7', fn:'S', category:'diatonic' }
        ] },
        { id:'thinTexture', title:'突弱抽空', text:'高潮前撤到室内乐规模的少数声部，用音色与动态落差代替更多和弦。', chords:[] }
      ]
    },
    {
      id:'ending', title:'尾声五型', nodes:[
        { id:'plagal', title:'变格圣咏与长主和弦', text:'IV 与小下属依次压低主音回归，最后让原位 I 持续十小节以上。', chords:[
          { offset:5, quality:'maj', roman:'IV', fn:'S', category:'diatonic' },
          { offset:5, quality:'min', roman:'iv', fn:'S', category:'borrowed' },
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', final:true }
        ] },
        { id:'fade', title:'主踏板渐隐', text:'主低音保持，上方逐层撤走声部，最后一个和弦不加强。', chords:[
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
          { offset:5, quality:'maj7', roman:'IVmaj7', fn:'S', category:'diatonic' },
          { offset:2, quality:'min7', roman:'ii65', fn:'S', category:'diatonic', inversion:1 },
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', final:true }
        ] },
        { id:'ninth', title:'悬空九音解体', text:'根音先消失，九音留在上方，最后收到纯八度泛音。', chords:[
          { offset:0, quality:'add9', roman:'Iadd9', fn:'T', category:'diatonic' }
        ] },
        { id:'minorToMajor', title:'小调终极转大调', text:'经三度或半音升华链离开小调，最终用新调原位大三和弦定格。', chords:[
          { offset:0, quality:'min', roman:'i', fn:'T', category:'borrowed' },
          { offset:8, quality:'maj', roman:'♭VI', fn:'S', category:'borrowed' },
          { offset:3, quality:'maj', roman:'♭III', fn:'C', category:'borrowed' },
          { offset:3, quality:'maj', roman:'I', fn:'T', category:'diatonic', localOffset:3, localMode:'major', final:true }
        ] },
        { id:'tragicCollapse', title:'彻底悲剧坍塌', text:'大三和弦短暂回光，挂四延迟降落，最终熄灭为原位小三和弦；之后只留单音片断与 ff 截断。', chords:[
          { offset:0, quality:'maj', roman:'I', fn:'T', category:'borrowed' },
          { offset:0, quality:'sus4', roman:'Isus4', fn:'T', category:'borrowed' },
          { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic', final:true }
        ] }
      ]
    }
  ];

  const CHECKLIST = [
    { id:'inversion', label:'转位与斜杠低音', target:'32%–44%', note:'统计低音不是根音的和弦；持续音与斜杠低音都计入。' },
    { id:'closure', label:'原位主和弦', target:'越少越集中', note:'纯净原位主和弦应是全曲稀缺事件；检查它是否只落在真正的终点。' },
    { id:'pedal', label:'同低音连续', target:'8 个事件以上', note:'连续相同低音表示踏板蓄压；常规写作通常只持续 2 至 4 个事件。' },
    { id:'chromatic', label:'变化与借用材料', target:'至少 1 项', note:'统计同主音借用、增六、那不勒斯、半减七、减七和色彩中介。' },
    { id:'voice', label:'逐声部禁忌', target:'0 项未通过', note:'检查平行五八、隐伏五八、交叉、重叠、间距与倾向音解决。' },
    { id:'silence', label:'单线与空五度留白', target:'3%–26%', note:'史诗与圣咏型取上限，悲剧型压缩到 3%–5%；留白仍需在总谱层单独安排。' }
  ];

  const COLLABORATIONS = [
    {
      id:'counterpoint', title:'复调连锁副属', cue:'展开期让各声部独立推进',
      text:'连续副属和弦把局部主音化一层层推远，低音与内声部按级进或半音移动，和声进行由复调线承担。',
      chords:[
        { offset:4, quality:'dom7', roman:'V7/vi', fn:'D', category:'secondary' },
        { offset:2, quality:'dom7', roman:'V7/V', fn:'D', category:'secondary' },
        { offset:9, quality:'dom7', roman:'V7/ii', fn:'D', category:'secondary' },
        { offset:2, quality:'min7', roman:'ii7', fn:'S', category:'diatonic' }
      ]
    },
    {
      id:'augmented', title:'增属与同主音暗化', cue:'阻塞圆号或弱音铜管',
      text:'增属和弦的升五音制造向外扩张的半音张力，同主音小和弦压低三度。两种材料都适合同一动机的明暗换色。',
      chords:[
        { offset:7, quality:'aug7', roman:'V7♯5', fn:'D', category:'chromatic' },
        { offset:0, quality:'min', roman:'i', fn:'T', category:'borrowed' }
      ]
    },
    {
      id:'halo', title:'远调光晕', cue:'钢片琴、簧风琴或高音泛音',
      text:'远调三和弦以高音区弱奏进入，低音仍停在原调主音或属音。新调中心先以色彩出现，再逐步获得功能确认。',
      chords:[
        { offset:0, quality:'maj9', roman:'Imaj9', fn:'T', category:'diatonic' },
        { offset:6, quality:'maj', roman:'♯IV', fn:'C', category:'chromaticMediant' },
        { offset:8, quality:'maj7', roman:'♭VImaj7', fn:'S', category:'borrowed' }
      ]
    },
    {
      id:'fixedSlide', title:'固定低音滑移配器', cue:'竖琴与弱音分部弦乐',
      text:'低音保持，竖琴与弱音弦乐把上方三和弦切成均匀色块。固定低音提供坐标，音色分层让非功能滑移保持透明。',
      chords:[
        { offset:5, quality:'min', roman:'Cm/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
        { offset:11, quality:'maj', roman:'B/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
        { offset:6, quality:'maj', roman:'F♯/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' },
        { offset:10, quality:'min', roman:'B♭m/G', fn:'C', category:'chromatic', bassOffset:0, bassLabel:'1' }
      ]
    },
    {
      id:'pedalOrchestration', title:'超长踏板配器', cue:'管风琴踏板、定音鼓滚奏、低音钟',
      text:'低音由管风琴踏板、定音鼓或低音钟延长，上方木管与弦乐逐层增加和弦密度。低音不换，配器层的进入与撤离承担张力曲线。',
      chords:[
        { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', inversion:2 },
        { offset:2, quality:'min7', roman:'V9sus4', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
        { offset:6, quality:'hdim7', roman:'viiø7/V', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' },
        { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic', bassOffset:7, bassLabel:'5' }
      ]
    },
    {
      id:'tragicTone', title:'悲剧轮回配器', cue:'大锣、低音竖琴刮奏、阻塞铜管',
      text:'大锣与低音竖琴刮奏先建立坠落感，阻塞圆号与弱音铜管承接非解决增六。相同和声在固定音色标签下反复出现，长程记忆由音色加固。',
      chords:[
        { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic' },
        { offset:11, quality:'dom7', roman:'Ger+6', fn:'D', category:'aug6', bassOffset:0, bassLabel:'1' },
        { offset:0, quality:'maj', roman:'I', fn:'T', category:'borrowed' },
        { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic', final:true }
      ]
    },
    {
      id:'meter', title:'打破方整节拍', cue:'在收束或转折前插入单小节',
      text:'用一小节 6/4、3/4、2/4 或 3/2 延长或压缩呼吸。和声可保持同一功能，节拍变化本身承担转折。',
      chords:[
        { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
        { offset:5, quality:'maj', roman:'IV', fn:'S', category:'diatonic' },
        { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' }
      ]
    }
  ];

  return { DEVICES, BASS_LINES, STRUCTURE_NODES, CHECKLIST, COLLABORATIONS };
});
