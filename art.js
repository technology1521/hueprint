/* Three original prints, drawn locally. Seeds keep the artwork reproducible. */
globalThis.HueArt = function (scene, scale) {
  'use strict'
  scale ??= 2
  const canvas = document.createElement('canvas')
  canvas.width = 1200 * scale
  canvas.height = 900 * scale
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.scale(scale, scale)
  let seed = 264217
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  const between = (low, high) => low + (high - low) * random()
  function paint(color, d) {
    ctx.fillStyle = color
    ctx.fill(new Path2D(d))
  }
  function stroke(color, d, width = 1) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke(new Path2D(d))
  }
  function dot(color, x, y, w, h = w, angle = 0) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
    ctx.fill()
  }
  function rect(color, x, y, w, h) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  function gradient(y, end, a, b) {
    const g = ctx.createLinearGradient(0, y, 0, end)
    g.addColorStop(0, a)
    g.addColorStop(1, b)
    return g
  }
  function leaf(x, y, angle, size, color, slim = 1) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(size, size * slim)
    paint(color, 'M0 0Q.35-.33 1 0Q.35 .27 0 0')
    stroke('#f9e2b038', 'M0 0Q.5-.02 .82 0', .011)
    ctx.restore()
  }
  function branch(x, y, angle, length, reach, shades, width) {
    const bend = between(-.45, .45)
    for (let i = 0; i < reach; i++) {
      const a = angle + i / reach * bend
      const x1 = x + Math.cos(a) * length, y1 = y + Math.sin(a) * length
      stroke(shades[0], 'M' + x + ' ' + y + 'L' + x1 + ' ' + y1, width * (1 - i / reach))
      x = x1
      y = y1
      if (i > 1) {
        const size = length * between(1.4, 2.7)
        leaf(x, y, a + between(.42, 1.2), size, shades[Math.floor(random() * shades.length)])
        leaf(x, y, a - between(.4, 1.25), size * between(.72, 1.15), shades[Math.floor(random() * shades.length)])
      }
    }
    leaf(x, y, angle + bend, length * 2.24, shades[0])
  }
  function coast() {
    const sun = '#f2522b', ink = '#122f35', light = '#fff1c5'
    rect(gradient(0, 460, '#f8bc7d', '#ffdea2'), 0, 0, 1200, 900)
    dot(sun, 490, 253, 105)
    paint('#ffdfa5', 'M116 295Q191 294 257 281L420 296L513 299L265 301Z')
    paint('#f9d695', 'M359 191L587 185L683 188L524 193Z')
    paint('#db7961', 'M0 332L190 344L313 366L424 367L540 398L652 390L701 373L830 368L877 346L946 326L1056 330L1200 303V454H0Z')
    paint('#a45547', 'M560 428L651 409L732 389L809 386L868 361L917 366L970 356L973 461L593 457Z')
    paint('#2f6971', 'M0 307L152 303L224 329L269 330L295 347L314 346L350 377L406 394L429 395L490 414L605 435L634 490L0 467Z')
    paint('#154a53', 'M0 358L151 358L198 381L233 379L267 395L305 403L310 420L347 426L377 439L350 480H0Z')
    rect(gradient(438, 700, '#187687', '#1c9b96'), 0, 438, 1200, 370)
    for (let i = 0; i < 1300; i++) {
      const x = between(0, 1200), y = between(440, 711)
      const glint = Math.abs(x - 490) < (y - 415) * between(.05, .7)
      rect(glint ? '#ffd490a2' : random() > .44 ? '#a0e0bb49' : '#07475b59', x, y, between(1, 22) + (y - 440) * .12, between(.6, 2.5))
    }
    paint('#155663', 'M662 491L695 468L743 456L780 433L799 427L821 403L995 410L1039 489Z')
    for (let i = 0; i < 48; i++) {
      const x = between(733, 956), y = 462 - (x - 733) * .44 + between(-14, 29)
      const w = between(9, 26)
      rect('#f9dca8', x, y - 11, w, 14)
      rect('#bd6d54', x + w * .64, y - 11, w * .36, 14)
      rect(ink, x + 3, y - 8, 2, 4)
    }
    paint('#13444d', 'M652 497L722 469L788 465L827 435L889 411L956 405L1002 501L794 510Z')
    // The white sail and ochre pennant sit on the reflection line.
    stroke(ink, 'M503 450L503 568', 2.3)
    paint('#fff6da', 'M498 454L446 546L499 542Z')
    paint('#ffe19a', 'M508 480L547 544L508 541Z')
    paint(sun, 'M504 449L527 451L505 457Z')
    paint(ink, 'M435 553L559 551L543 566H460Z')
    stroke('#f7cd97', 'M464 570h87M481 577h34M455 582h55M508 588h22', 3)
    // Stone arch with a sunlit inner lip.
    paint('#df7448', 'M0 0H1200V710H916V341C916 183 760 60 542 60C324 60 190 185 190 341V714H0Z')
    paint('#f2ad6f', 'M0 0H1200V710H1027V311C1027 112 849-20 601-20C352-20 130 86 130 332V729H0Z')
    paint('#9d4235', 'M0 0H202Q97 111 98 307V700H0Z')
    paint('#fbd196', 'M133 690V342C133 156 266 55 444 26C266 89 183 192 183 341V709Z')
    paint('#f9c27f', 'M1013 327Q974 100 755 22Q974 64 1026 299L1033 705L1011 690Z')
    // Terracotta tiled floor with sharply angled evening shadows.
    rect('#e1653e', 0, 690, 1200, 210)
    rect('#ffd799', 0, 681, 1200, 12)
    paint('#bf4a35', 'M0 728L1200 715V900H0Z')
    paint('#f39054', 'M122 705L865 694L608 900H0V840Z')
    stroke('#893b32', 'M0 751H1200M0 845H1200M186 690L-21 900M406 690L317 900M632 690L730 900M853 690L1080 900', 4)
    paint('#793731', 'M948 748L526 749L199 852L1050 818L1200 711Z')
    // Gray-green olive leaves overlap the opening at different depths.
    const branches = ['#142f31', '#1a4940', '#265947', '#758344', '#153835']
    for (let i = 0; i < 16; i++) {
      branch(878 + between(-44, 44), 548, between(-2.46, -.5), between(19, 38), Math.floor(between(8, 14)), branches, between(3, 7))
    }
    for (let i = 0; i < 8; i++) {
      branch(885, 514, between(-2.85, -.72), between(14, 24), Math.floor(between(10, 15)), [ink, '#1b463a', '#668040'], 5)
    }
    for (const [x, y] of [[944, 231], [1056, 354], [739, 375], [848, 260], [652, 262], [836, 410]]) {
      dot('#c44924', x, y, 25, 27)
      dot('#f48713', x - 4, y - 3, 22, 24)
      dot('#f9cb54', x - 13, y - 10, 5, 7)
      leaf(x, y - 22, -2.7, 39, ink)
    }
    // Amphora and handles.
    stroke('#7b271f', 'M795 564C643 537 704 706 781 698M980 556C1133 520 1084 707 992 696', 31)
    stroke('#fb7841', 'M794 554C665 541 689 635 742 679M980 549C1081 520 1097 612 1036 658', 13)
    paint('#932e26', 'M802 501H955V558C1091 600 1038 763 964 791L960 821H796L792 795C687 717 699 614 799 557Z')
    paint('#e74c24', 'M803 512L927 515V565C993 623 960 762 899 801L794 796C672 733 718 594 803 557Z')
    paint('#fd8042', 'M809 547V567C728 602 729 704 767 754C765 700 785 643 848 588L868 550Z')
    dot(ink, 877, 498, 86, 15)
    stroke('#ff8f4b', 'M789 496Q876 520 966 497', 16)
    stroke('#ffe3a3', 'M734 614Q860 643 1021 609M721 653Q855 682 1033 648', 5)
    for (let i = 0; i < 15; i++) {
      const x = 740 + i * 19, y = 644 - ((x - 866) / 35) ** 2
      dot('#fcd89b', x, y, 4, 8, .4)
    }
    // Citrus on a hand-painted platter.
    dot('#813427', 527, 826, 209, 30)
    dot('#1a5554', 526, 798, 177, 47)
    dot(light, 526, 786, 190, 39)
    dot('#236568', 526, 786, 166, 28)
    dot('#f3cf84', 526, 784, 148, 22)
    for (const [x, y] of [[462, 742], [560, 718], [519, 759], [605, 764]]) {
      dot('#cf4d1e', x, y, 53, 47)
      dot('#ffad23', x - 7, y - 6, 47, 43)
      dot('#ffd050', x - 21, y - 21, 20, 10, -.5)
      leaf(x, y - 40, 3.28, 68, '#224737', 1.5)
    }
    for (let i = 0; i < 7; i++) branch(-25, between(167, 295), between(-.78, .77), 22, 7 + Math.floor(random() * 6), [ink, '#15554a', '#758344'], 5)
    for (const [x, y] of [[71, 178], [157, 272], [105, 381]]) {
      dot('#d94621', x, y, 40, 42)
      dot('#fb9522', x - 7, y - 4, 32, 37)
      leaf(x, y - 27, -2.5, 67, ink)
    }
    paint('#173a39', 'M0 900V730L279 900Z')
  }
  function glacier() {
    rect(gradient(0, 620, '#172e50', '#de91a0'), 0, 0, 1200, 900)
    for (let i = 0; i < 132; i++) dot('#fff5d5b0', random() * 1200, random() * 400, between(.4, 2.2))
    dot('#fff1be', 800, 200, 97)
    ctx.save()
    ctx.beginPath()
    ctx.arc(800, 200, 97, 0, 2 * Math.PI)
    ctx.clip()
    dot(gradient(0, 620, '#172e50', '#de91a0'), 835, 168, 92)
    ctx.restore()
    paint('#c57385', 'M0 420L410 278L540 378L745 310L1008 368L1200 295V780H0Z')
    paint('#52436a', 'M0 522L172 369L242 401L454 119L495 157L524 260L589 224L828 514L992 389L1200 473V730H0Z')
    paint('#fce7d8', 'M102 469L172 369L242 401L454 119L403 297L366 275L300 407L309 344L214 455L178 404Z')
    paint('#dfa3a1', 'M454 119L495 157L524 260L589 224L712 376L584 285L546 372L480 230L495 283Z')
    paint('#9883a1', 'M453 125L424 278L384 316L314 475L463 333L451 403L508 352Z')
    paint('#332e54', 'M0 473L158 501L276 438L429 529L638 342L768 452L932 388L1147 468L1200 451V684H0Z')
    paint('#af7b8d', 'M532 450L638 342L768 452L647 398L654 471L596 421Z')
    rect(gradient(557, 900, '#f4a58e', '#423551'), 0, 557, 1200, 343)
    for (let i = 0; i < 1100; i++) {
      const x = random() * 1200, y = between(563, 899)
      rect(Math.abs(x - 793) < random() * 121 ? '#ffeba876' : '#33305755', x, y, random() * 64, between(.6, 5))
    }
    function pine(x, bottom, size) {
      const col = '#12233c'
      rect(col, x, bottom - size, size * .013, size)
      for (let i = 0; i < 14; i++) {
        const top = bottom - size + size * i / 17, width = size / 137 * (i + 1.8)
        paint(col, 'M' + x + ' ' + top + 'l' + width + ' ' + size * .175 + 'l-' + 2 * width + ' 0Z')
      }
    }
    paint('#12233c', 'M0 488L294 632L578 658L610 681L254 708L0 802Z')
    for (let i = 0; i < 65; i++) {
      const x = random() * 520
      pine(x, x * .25 + 557, between(90, 420) * (1 - x / 560))
    }
    paint('#12233c', 'M0 900V836L240 874L565 842L810 866L1152 648L1200 601V900Z')
    for (let i = 0; i < 37; i++) {
      const x = between(869, 1200)
      pine(x, 870 - (x - 854) * .55, between(120, 482) * (x - 776) / 412)
    }
    paint('#1a2442', 'M575 725h132l-19 17h-93z')
    stroke('#1a2442', 'M660 726l-58-31M614 719l-34 54', 4)
    dot('#1a2442', 633, 684, 12)
    dot('#1a2442', 633, 711, 20, 25)
  }
  function bloom() {
    rect('#e9b3b5', 0, 0, 1200, 900)
    const blooms = [[240, 180, 270], [942, 720, 310], [1155, 95, 235], [145, 880, 251], [631, 385, 308]]
    for (let i = 0; i < 48; i++) {
      const x = between(0, 1200), y = between(0, 900)
      leaf(x, y, between(0, Math.PI * 2), between(220, 550), random() > .48 ? '#16554a' : '#38705b', 2)
    }
    const colors = ['#fff2d0', '#f75f47', '#e2c813', '#f67455', '#fff5c8']
    for (const [idx, [x, y, size]] of blooms.entries()) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(random() * 3)
      ctx.scale(size, size)
      const n = 9 + Math.floor(random() * 5)
      for (let j = 0; j < n; j++) {
        ctx.rotate(Math.PI * 2 / n + between(-.04, .05))
        const fill = colors[idx]
        ctx.save()
        ctx.scale(between(.8, 1.14), between(.73, 1.13))
        paint(fill, 'M.03 0C.36-.27 .84-.42 1.04-.13Q1.17 .02 .98 .06Q1.03 .24 .78 .24C.62 .28 .46 .16 .03 0')
        stroke('#a6292939', 'M.05 0Q.36-.12 .82-.09M.08 0Q.38 0 .7 .12M.08 0Q.48-.02 .65-.19', .009)
        ctx.restore()
      }
      dot('#81331d', 0, 0, .276)
      dot('#f69828', .01, -.026, .256)
      for (let i = 0; i < 250; i++) {
        const angle = i * 2.399963, radius = .247 * Math.sqrt(i / 250)
        dot(random() < .55 ? '#422a2c' : '#e45028', Math.cos(angle) * radius, Math.sin(angle) * radius, between(.003, .019))
      }
      ctx.restore()
    }
  }
  if (scene === 'glacier') glacier()
  else if (scene === 'bloom') bloom()
  else coast()
  // Fine print grain plus a second scattering of warm paper fibers.
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const pixels = image.data
  for (let i = 0; i < pixels.length; i += 4) {
    const delta = (random() - .5) * 23
    pixels[i] += delta
    pixels[i + 1] += delta
    pixels[i + 2] += delta
  }
  ctx.putImageData(image, 0, 0)
  for (let i = 0; i < 36000; i++) {
    const mark = random()
    rect(mark > .5 ? '#fff2bb36' : '#35182022', random() * 1200, random() * 900, between(.3, 2), between(.4, 1.6))
  }
  return canvas
}
