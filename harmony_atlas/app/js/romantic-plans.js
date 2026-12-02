/* romantic-plans.js - long-range tonal plans and empirical baselines. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RomanticPlans = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const QUALITIES = {
    dom7b5: {
      id:'dom7b5', name:'降五属七和弦', intervals:[0,4,6,10], steps:[0,2,4,6],
      symbol:'7♭5', stability:0.45, color:0.6, seventh:true
    },
    dom7sus4: {
      id:'dom7sus4', name:'属七挂四和弦', intervals:[0,5,7,10], steps:[0,3,4,6],
      symbol:'7sus4', stability:0.62, color:0.42, seventh:true
    },
    dom9sus4: {
      id:'dom9sus4', name:'属九挂四和弦', intervals:[0,5,7,10,14], steps:[0,3,4,6,8],
      symbol:'9sus4', stability:0.58, color:0.5, seventh:true
    },
    maj9: {
      id:'maj9', name:'大九和弦', intervals:[0,4,7,11,14], steps:[0,2,4,6,8],
      symbol:'maj9', stability:0.86, color:0.35, seventh:true
    }
  };

  const PLAN_STEPS = [
    '先列出各段调性中心与 3–5 个情感节点，指定全曲唯一一次完全闭合。',
    '先写外声部长线：低音明确上升、下降或踏板锚定，转位与斜杠低音保持 35%–44%。',
    '先搭稳 80% 以上的 T/D/S/DD/(D) 功能骨架，再把约 12% 色彩与 5% 线性经过放到结构节点。',
    '检查留白、持续音声部间距与低频密度；I64、半减七和大七属悬置要分配不同进入力度。'
  ];

  const FINGERPRINT = [
    { id:'function', label:'经典功能', pct:82.9, countLabel:'约 4,640 个事件' },
    { id:'color', label:'非功能色彩', pct:12.2, countLabel:'约 680 个事件' },
    { id:'linear', label:'线性经过', pct:4.9, countLabel:'约 270 个事件' }
  ];

  const METRICS = [
    { label:'功能与色彩配比', value:'82.9 / 12.2 / 4.9', detail:'4,394 小节、超过 5,600 个和声事件中的功能、非功能色彩与线性经过占比。' },
    { label:'转位与斜杠低音', value:'32%–44%', detail:'四部均值约 40%；高密度悲剧双乐章达到 43.6%，低音优先走级进、半音线或持续音。' },
    { label:'无和弦留白', value:'3%–26%', detail:'史诗与圣咏型乐章 17%–26%；悲剧型压缩到 3%–5%，集中投放在转调桥、重击前与尾声闸门。' },
    { label:'和声节奏', value:'0.08–4 和弦/小节', detail:'常态 1–2 个；踏板增六、圣咏与尾声可拉长到 6–13 小节一换，高潮冲刺加密到 3–4 个。' },
    { label:'主属踏板跨度', value:'8–37+ 小节', detail:'单低音最长可连续 45 个和声事件；定音鼓滚奏可持续 29 小节。' },
    { label:'原位主和弦', value:'全曲唯一', detail:'纯净、满编、长时值的原位 I 留给终极闭合；其他主音回归使用转位、加音、截断或同主音小调。' }
  ];

  const TRANSITIONS = [
    { label:'色彩三度中音', count:72, pct:33.5 },
    { label:'纯五度与纯四度', count:42, pct:19.5 },
    { label:'同主音大小调互换', count:26, pct:12.1 },
    { label:'进出无调心', count:22, pct:10.2 },
    { label:'大二度移调', count:21, pct:9.8 },
    { label:'半音与那不勒斯', count:20, pct:9.3 },
    { label:'关系大小调', count:9, pct:4.2 },
    { label:'三全音移调', count:3, pct:1.4 }
  ];

  const PLANS = [
    {
      id:'progressive',
      title:'渐进调性',
      short:'单向调性弧线',
      summary:'调性中心按段落单向迁移，终点不回到起点；每个新中心都要有可听的确认。',
      closureNote:'完全闭合只出现在末段，前面的主音回归保持开放或转位。',
      stages:[
        {
          id:'crisis', title:'危机', keyOffset:0, mode:'naturalMinor', closure:16,
          description:'从当前主音的小调开始，停在属七和弦，不落原位主音。',
          devices:['开放属功能','♭VI 色彩','iiø65 半减七'],
          chords:[
            { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic' },
            { offset:8, quality:'maj', roman:'♭VI', fn:'S', category:'borrowed' },
            { offset:2, quality:'hdim7', roman:'iiø65', fn:'S', category:'diatonic', inversion:1 },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
          ]
        },
        {
          id:'false-dawn', title:'虚假曙光', keyOffset:8, mode:'major', preferFlats:true, closure:38,
          description:'转入 ♭VI 大调，用六和弦和大七和弦延长明亮感，仍在属功能上停住。',
          devices:['大六与小七双解','大七和弦','开放 V7'],
          chords:[
            { offset:0, quality:'six', roman:'I6 = vi7/1', fn:'T', category:'diatonic' },
            { offset:5, quality:'maj7', roman:'IVmaj7', fn:'S', category:'diatonic' },
            { offset:2, quality:'min7', roman:'ii65 = IV6', fn:'S', category:'diatonic', inversion:1 },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
          ]
        },
        {
          id:'abyss', title:'深渊留白', keyOffset:1, mode:'major', preferFlats:true, closure:6,
          description:'换到 ♭II 调域，撤掉完整和弦，只留单线、八度或空五度。',
          devices:['4–12 小节留白','空五度','单线半音'],
          chords:[]
        },
        {
          id:'arrival', title:'终极确立', keyOffset:3, mode:'major', preferFlats:true, closure:100,
          description:'在 ♭III 大调完成唯一一次满编原位主和弦。',
          devices:['I64–V7–I','唯一原位主和弦'],
          chords:[
            { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', inversion:2 },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', final:true }
          ]
        }
      ]
    },
    {
      id:'deferred',
      title:'延迟闭合',
      short:'单中心，后移主和弦',
      summary:'主音不换，闭合时间不断后移；转位、七音、加六与属踏板承担延续。',
      closureNote:'前三次回到主音都避开原位三和弦，最后一次才允许完全闭合。',
      stages:[
        {
          id:'open-exposition', title:'开放呈示', keyOffset:0, mode:'major', closure:28,
          description:'主音只以六和弦、大七与转位出现，进行停在 V7。',
          devices:['I6 与 Imaj7','ii65 = IV6','开放 V7'],
          chords:[
            { offset:0, quality:'six', roman:'I6 = vi7/1', fn:'T', category:'diatonic' },
            { offset:0, quality:'maj7', roman:'Imaj7 = iii/1', fn:'T', category:'diatonic' },
            { offset:5, quality:'maj7', roman:'IVmaj7', fn:'S', category:'diatonic' },
            { offset:2, quality:'min7', roman:'ii65 = IV6', fn:'S', category:'diatonic', inversion:1 },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
          ]
        },
        {
          id:'dominant-pedal', title:'属踏板蓄压', keyOffset:0, mode:'major', closure:62,
          description:'低音固定在属音，上方更换和弦密度与延伸音，不离开属功能。',
          devices:['属持续音','V7sus4','V9'],
          chords:[
            { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', inversion:2 },
            { offset:7, quality:'dom7sus4', roman:'V7sus4', fn:'D', category:'diatonic' },
            { offset:7, quality:'dom9', roman:'V9', fn:'D', category:'diatonic' },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
          ]
        },
        {
          id:'reset', title:'留白闸门', keyOffset:0, mode:'major', closure:8,
          description:'高潮前撤掉完整和声，持续 4–12 小节，只留单线、八度或空五度。',
          devices:['密度重置','单线','空五度'],
          chords:[]
        },
        {
          id:'final-closure', title:'完全闭合', keyOffset:0, mode:'major', closure:100,
          description:'用 I64–V7–I 完成全曲唯一一次原位主和弦。',
          devices:['I64–V7–I','原位主和弦'],
          chords:[
            { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', inversion:2 },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', final:true }
          ]
        }
      ]
    },
    {
      id:'mediant',
      title:'中音链',
      short:'三度关系迁移',
      summary:'调性中心按大三度链迁移，每一站先确立主音，末站回收到起始中心。',
      closureNote:'中间各站只做局部确认，真正的原位主和弦留给回收段。',
      stages:[
        {
          id:'origin', title:'起始中心', keyOffset:0, mode:'major', closure:25,
          description:'先确认起始大调，只给出 I–V7 的开放框架。',
          devices:['局部主音确认','开放属功能'],
          chords:[
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
          ]
        },
        {
          id:'upper-third', title:'上三度', keyOffset:4, mode:'major', closure:52,
          description:'上移大三度，用六和弦与大七和弦建立新的主音中心。',
          devices:['大三度调区','I6','IVmaj7'],
          chords:[
            { offset:0, quality:'six', roman:'I6 = vi7/1', fn:'T', category:'diatonic' },
            { offset:5, quality:'maj7', roman:'IVmaj7', fn:'S', category:'diatonic' },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
          ]
        },
        {
          id:'far-light', title:'远光', keyOffset:8, mode:'major', preferFlats:true, closure:74,
          description:'再上移大三度，保留主音但加入七和弦与六和弦的柔和色彩。',
          devices:['大三度链','大六与小七双解','大七和弦'],
          chords:[
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
            { offset:9, quality:'min7', roman:'vi7/1 = I6', fn:'T', category:'diatonic', inversion:1 },
            { offset:5, quality:'maj7', roman:'IVmaj7', fn:'S', category:'diatonic' },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
          ]
        },
        {
          id:'tritone-pole', title:'三全音极点', keyOffset:6, mode:'major', closure:88,
          description:'把相距三全音的调区放在全曲冲突顶点，只做一次原位主音确认，随后立刻回收。',
          devices:['三全音调区','冲突顶点','局部主音确认'],
          chords:[
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
            { offset:2, quality:'min7', roman:'ii7', fn:'S', category:'diatonic' },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
          ]
        },
        {
          id:'return', title:'回收', keyOffset:0, mode:'major', closure:100,
          description:'回到起始中心，用 I64–V7–I 完成唯一完全闭合。',
          devices:['回收主音','I64–V7–I'],
          chords:[
            { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', inversion:2 },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', final:true }
          ]
        }
      ]
    },
    {
      id:'pedal',
      title:'踏板尾声',
      short:'持续音与变格收束',
      summary:'先用属持续音固定低音，再在主持续音上做变格循环，最后落到原位主和弦。',
      closureNote:'属踏板负责蓄压，主踏板负责缓和，原位 I 只在尾声出现。',
      stages:[
        {
          id:'dominant-floor', title:'属踏板', keyOffset:0, mode:'major', closure:45,
          description:'低音固定在属音，上方从 I64 换到 V7sus4、V9 与 V7。',
          devices:['属持续音','V7sus4','V9'],
          chords:[
            { offset:0, quality:'maj', roman:'I64', fn:'T', category:'diatonic', inversion:2 },
            { offset:7, quality:'dom7sus4', roman:'V7sus4', fn:'D', category:'diatonic' },
            { offset:7, quality:'dom9', roman:'V9', fn:'D', category:'diatonic' },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
          ]
        },
        {
          id:'dominant-high', title:'高位属踏板', keyOffset:0, mode:'major', closure:70,
          description:'保持属低音，增加上方延伸音与紧张度，不改变低音。',
          devices:['属持续音','V7♯11','延伸音'],
          chords:[
            { offset:7, quality:'dom7sus4', roman:'V7sus4', fn:'D', category:'diatonic' },
            { offset:7, quality:'dom9', roman:'V9', fn:'D', category:'diatonic' },
            { offset:7, quality:'dom7s11', roman:'V7♯11', fn:'D', category:'diatonic' },
            { offset:7, quality:'dom7', roman:'V7', fn:'D', category:'diatonic' }
          ]
        },
        {
          id:'tonic-halo', title:'主踏板', keyOffset:0, mode:'major', closure:82,
          description:'主低音落地后继续走变格与共同音减七，暂不停止和声运动。',
          devices:['主持续音','CT°7','变格循环'],
          chords:[
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
            { offset:6, quality:'dim7', roman:'CT°7 / I', fn:'D', category:'secondary', bassOffset:0, bassLabel:'1' },
            { offset:5, quality:'maj7', roman:'IVmaj7', fn:'S', category:'diatonic' },
            { offset:2, quality:'min7', roman:'ii65 = IV6', fn:'S', category:'diatonic', inversion:1 },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' }
          ]
        },
        {
          id:'plagal-tail', title:'变格尾声', keyOffset:0, mode:'major', closure:100,
          description:'用下属与小下属完成变格收束，最后停在原位主和弦。',
          devices:['IV–iv–I','同主音小下属','完全闭合'],
          chords:[
            { offset:5, quality:'maj', roman:'IV', fn:'S', category:'diatonic' },
            { offset:5, quality:'min', roman:'iv', fn:'S', category:'borrowed' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', final:true }
          ]
        }
      ]
    },
    {
      id:'suspension',
      title:'留白闸门',
      short:'空五度、滑移与悬空转调',
      summary:'完整和声在关键节点被抽空，空五度、固定低音滑移和无调心半音线先消磁，再让远调三和弦以极简织体落地。',
      closureNote:'留白段落不写入四声部和弦；它的作用是清空旧调记忆，让随后极简的新调确认获得足够落差。',
      stages:[
        {
          id:'open-fifth', title:'空五度铺底', keyOffset:0, mode:'major', closure:8,
          description:'只保留根音与五音，撤掉三度，让调式与功能暂时悬空。',
          devices:['空五度','三度缺席','极弱动态'],
          chords:[]
        },
        {
          id:'fixed-bass-slide', title:'固定低音滑移', keyOffset:0, mode:'major', closure:28,
          description:'低音钉在 G，上方三和弦按半音与三度滑移；功能被固定低音掩盖，色彩持续漂移。',
          devices:['固定低音','非功能三和弦','竖琴与弱音弦乐'],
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
          id:'suspended-counterpoint', title:'无调心对位', keyOffset:1, mode:'major', preferFlats:true, closure:18,
          description:'撤掉纵向和弦，用二至三声部半音对位持续六小节，旧调主和弦在转调前不再出现。',
          devices:['二声部半音线','无低音','消磁'],
          chords:[]
        },
        {
          id:'dominant-fifth', title:'属空五度屏息', keyOffset:1, mode:'major', preferFlats:true, closure:32,
          description:'只留新调属音与上方五度，不出现三度，屏息后直接进入远调圣咏。',
          devices:['属空五度','屏息闸门','极简进入'],
          chords:[]
        },
        {
          id:'chorale-arrival', title:'远调圣咏', keyOffset:1, mode:'major', preferFlats:true, closure:100,
          description:'新调第一次出现就用低密度圣咏织体确认，不再补写旧调属准备。',
          devices:['♭II 调区','圣咏织体','三和弦直落'],
          chords:[
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic' },
            { offset:5, quality:'maj7', roman:'IVmaj7', fn:'S', category:'diatonic' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'diatonic', final:true }
          ]
        }
      ]
    },
    {
      id:'tragic',
      title:'悲剧轮回',
      short:'非解决增六、大转小与死亡圣咏',
      summary:'用固定低音上的非解决德式增六建立轮回地标，以 I 到 i 的瞬时坍塌刻入宿命，结尾由死亡圣咏走向单音熄灭。',
      closureNote:'主音可以多次出现，但只允许一次短暂的大三和弦微光；真正终止由原位小三和弦雷击完成。',
      stages:[
        {
          id:'void', title:'空八度坠落', keyOffset:0, mode:'naturalMinor', closure:10,
          description:'大锣与空八度先坠落，三度缺席；主音存在但调式色彩尚未确定。',
          devices:['空八度','大锣','调式悬置'],
          chords:[]
        },
        {
          id:'rotational-ger', title:'轮回增六', keyOffset:0, mode:'naturalMinor', closure:36,
          description:'A♭7 悬置在固定低音上，不作属解决，随后按小三度移调为 F7/A，形成跨段的悲剧地标。',
          devices:['非解决 Ger+6','固定低音','小三度移调'],
          chords:[
            { offset:11, quality:'dom7', roman:'Ger+6/C', fn:'D', category:'aug6', bassOffset:3, bassLabel:'♭3' },
            { offset:11, quality:'dom7', roman:'Ger+6/D', fn:'D', category:'aug6', bassOffset:5, bassLabel:'4' },
            { offset:8, quality:'dom7', roman:'Ger+6/A', fn:'D', category:'aug6', bassOffset:0, bassLabel:'1' }
          ]
        },
        {
          id:'major-collapse', title:'大转小坍塌', keyOffset:0, mode:'naturalMinor', closure:58,
          description:'全乐队大三和弦短暂燃起，在宿命节奏中直接降三音坍塌为同主音小三和弦。',
          devices:['I → i','降三音','宿命节奏'],
          chords:[
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'borrowed' },
            { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic' }
          ]
        },
        {
          id:'inverted-return', title:'倒置再现', keyOffset:0, mode:'naturalMinor', closure:70,
          description:'抒情副部先在 ♭II 大调提前再现，制造虚假曙光；延迟的主部随后以小调形态回砸，粉碎凯旋。',
          devices:['倒置再现部','♭II 虚假曙光','主部小调回砸'],
          chords:[
            { offset:1, quality:'maj', roman:'♭II', fn:'C', category:'neapolitan', localOffset:1, localMode:'major' },
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'borrowed' },
            { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic' }
          ]
        },
        {
          id:'death-chorale', title:'死亡圣咏', keyOffset:0, mode:'naturalMinor', closure:82,
          description:'定音鼓长滚奏铺底，那不勒斯、小属与半减七沿圣咏和声逐级压向主音。',
          devices:['N/A','半减七','定音鼓滚奏'],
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
          id:'extinction', title:'单音熄灭', keyOffset:0, mode:'naturalMinor', closure:100,
          description:'大三和弦与挂四短暂回光，随后落到长小三和弦；尾声只留主音、五度和三音的单音片断，最后由 ff 主和弦截断。',
          devices:['I → Isus4 → i','单音片断','ff 截断'],
          chords:[
            { offset:0, quality:'maj', roman:'I', fn:'T', category:'borrowed' },
            { offset:0, quality:'sus4', roman:'Isus4', fn:'T', category:'borrowed' },
            { offset:0, quality:'min', roman:'i', fn:'T', category:'diatonic', final:true }
          ]
        }
      ]
    }
  ];

  return { QUALITIES, PLAN_STEPS, FINGERPRINT, METRICS, TRANSITIONS, PLANS };
});
