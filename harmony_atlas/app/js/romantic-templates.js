/* romantic-templates.js - step-by-step application templates for the Romantic workbench. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RomanticTemplates = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TEMPLATES = [
    {
      id:'farewell',
      recipeId:'farewell',
      title:'告别主题',
      use:'抒情怀旧 / 影视告别',
      length:'12–16 小节',
      goal:'把原位主和弦留到末段，用低音下行维持长句。',
      steps:[
        { block:0, bars:'1–4', task:'低音停在属音，主和弦先以转位、六和弦和加九音出现。' },
        { block:1, bars:'5–10', task:'低音按 D–C♯–B–A 下行，每小节换和弦，保持外声部平滑。' },
        { block:2, bars:'11–16', task:'小下属压低主音，再用 ♭VI 截断刚落下的主和弦。' }
      ]
    },
    {
      id:'prayer',
      recipeId:'prayer',
      title:'圣咏光晕',
      use:'圣洁祈祷 / 片尾升华',
      length:'10–12 小节',
      goal:'主踏板保持低音，上方换色，末段用等音关系升半音转调。',
      steps:[
        { block:0, bars:'1–6', task:'低音保持主音，上方依次换入六和弦、大七和弦与共同音减七。' },
        { block:1, bars:'7–12', task:'法国增六埋下远调音，长音等音改写后进入升半音大调。' }
      ]
    },
    {
      id:'epic',
      recipeId:'epic',
      title:'史诗属踏板',
      use:'高潮蓄势 / 交响展开',
      length:'16–20 小节',
      goal:'属低音长时间不解决，上方不断加厚，最后才落原位主和弦。',
      steps:[
        { block:0, bars:'1–10', task:'低音固定在属音，和弦从 I64 逐层加到九音、十三音与半减七。' },
        { block:1, bars:'11–20', task:'低音按 E–F–G–A♭–A–B♭ 爬升，最后用 I64–V7–I 收束。' }
      ]
    },
    {
      id:'crisis',
      recipeId:'crisis',
      title:'危机崩塌',
      use:'悲剧展开 / 冲突段落',
      length:'14–18 小节',
      goal:'先让半减七悬停，再用长下行低音和固定低音撞击累积压力。',
      steps:[
        { block:0, bars:'1–6', task:'Gø7 停住数小节，主音缺席，随后直接砸入小调和弦。' },
        { block:1, bars:'7–14', task:'低音连续下行，功能不断变化，方向保持单一。' },
        { block:2, bars:'15–18', task:'固定 F 低音上撞入减七与那不勒斯大七，随后撤空为滚奏。' }
      ]
    },
    {
      id:'heroic',
      recipeId:'heroic',
      title:'英雄跃迁',
      use:'进行曲 / 戏剧转折',
      length:'16–20 小节',
      goal:'先用方整主题立住，再用半音七和弦和低音爬升打开远调。',
      steps:[
        { block:0, bars:'1–4', task:'主和弦与属和弦交替，建立紧凑的进行曲骨架。' },
        { block:1, bars:'5–8', task:'七和弦按半音平行滑移，功能和声暂时让位给声部运动。' },
        { block:2, bars:'9–14', task:'低音按 A♭–A–B♭–B 上行，推入同主音大调。' },
        { block:3, bars:'15–20', task:'阻碍进行后连续切到三全音与三度远区，避免凯旋式落主。' }
      ]
    },
    {
      id:'mystery',
      recipeId:'mystery',
      title:'奇幻悬空',
      use:'幽暗场景 / 奇幻转场',
      length:'18–22 小节',
      goal:'用空五度和固定低音滑移消解功能，再以极简织体进入远调。',
      steps:[
        { block:0, bars:'1–2', task:'只留空五度，撤掉三度，让调式暂时悬空。' },
        { block:1, bars:'3–10', task:'低音保持 G，上方三和弦做非功能平行滑移。' },
        { block:2, bars:'11–16', task:'撤掉纵向和弦，改用二声部半音线清空旧调记忆。' },
        { block:3, bars:'17–22', task:'属空五度屏息，随后直接进入远调圣咏。' }
      ]
    },
    {
      id:'tragedy',
      recipeId:'tragedy',
      title:'悲剧终章',
      use:'悲剧收束 / 终曲坍塌',
      length:'18–24 小节',
      goal:'非解决增六建立轮回地标，大转小坍塌后熄灭为主小三和弦。',
      steps:[
        { block:0, bars:'1–2', task:'大锣与空八度坠落，三度缺席，调式尚未确定。' },
        { block:1, bars:'3–10', task:'非解决德式增六悬置在固定低音上，按小三度移调。' },
        { block:2, bars:'11–12', task:'大三和弦短暂燃起，随即只降三音坍塌为小三和弦。' },
        { block:3, bars:'13–20', task:'定音鼓滚奏铺底，死亡圣咏逐级压向主音。' },
        { block:4, bars:'21–24', task:'挂四回光后落到长小三和弦，以单音片断和 ff 截断收尾。' }
      ]
    },
    {
      id:'slowBridge',
      recipeId:'slowBridge',
      title:'慢板远调桥',
      use:'慢板变奏 / 远关系转调',
      length:'16–22 小节',
      goal:'属踏板换色后，用等音、泛音和单小节新里曼平推完成远转。',
      steps:[
        { block:0, bars:'1–6', task:'B♭ 属踏板保持，低音不动，上方从共同音减七逐层换色。' },
        { block:1, bars:'7–12', task:'突切等音那不勒斯，再由木管复调沿半音折返主调。' },
        { block:2, bars:'13–14', task:'只留自然泛音 G，两小节后直接切入 e 小调。' },
        { block:3, bars:'15', task:'在 3/2 拍内让其余声部各移半音，一小节内进入 C。' },
        { block:4, bars:'16–22', task:'以 C♭maj7 绕开属七归主，停在 add9 后渐隐。' }
      ]
    }
  ];

  return { TEMPLATES };
});
