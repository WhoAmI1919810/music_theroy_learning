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
    '先列出各段调性中心，指定全曲唯一一次完全闭合。',
    '先写低音方向与外声部，再填内声部功能。',
    '非终点处用转位、借用、踏板、等音重释或留白推迟原位主和弦。'
  ];

  const METRICS = [
    { label:'转位与斜杠低音', value:'32%–40%', detail:'平均约 38%，低音优先走级进、半音线或持续音。' },
    { label:'无和弦与留白', value:'17%–26%', detail:'单线、空五度、打击乐滚奏或极细二声部。' },
    { label:'和声节奏', value:'0.08–4 和弦/小节', detail:'踏板与尾声可 4–13 小节一换，终止冲刺可 3–4 和弦/小节。' },
    { label:'主属踏板跨度', value:'8–37+ 小节', detail:'最高连续 45 个和声事件锚定同一属低音。' }
  ];

  const TRANSITIONS = [
    { label:'色彩三度中音', count:49, pct:32.2 },
    { label:'纯五度与纯四度', count:30, pct:19.7 },
    { label:'无调心过渡', count:20, pct:13.2 },
    { label:'大二度移调', count:17, pct:11.2 },
    { label:'半音与那不勒斯', count:15, pct:9.9 },
    { label:'同主音互换', count:13, pct:8.6 },
    { label:'关系大小调', count:7, pct:4.6 },
    { label:'三全音移调', count:1, pct:0.7 }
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
    }
  ];

  return { QUALITIES, PLAN_STEPS, METRICS, TRANSITIONS, PLANS };
});
