(() => {
  const canvas = document.querySelector('[data-pixel-scene]');
  const screen = canvas?.getContext('2d');
  if (!screen) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const frameRate = 12;

  // Each unit maps to one pixel of the canvas, regardless of its display size.
  const colors = {
    outline: '#1a1529',
    wall: '#352644',
    shadow: '#281e37',
    trim: '#684766',
    desk: '#93606e',
    screen: '#191a31',
    lavender: '#bb9bee',
    peach: '#ffbb9c',
    gold: '#ffdbad',
  };

  const stars = [
    [39, 36], [54, 55], [73, 29], [91, 46], [108, 34], [157, 28],
    [174, 46], [195, 34], [45, 67], [66, 77], [179, 66], [32, 84],
  ];

  function rect(ctx, x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function pixels(ctx, rectangles) {
    for (const rectangle of rectangles) rect(ctx, ...rectangle);
  }

  function pixelCircle(ctx, x, y, radius, color) {
    for (let row = -radius; row <= radius; row++) {
      const halfWidth = Math.floor(Math.sqrt(radius * radius - row * row));
      rect(ctx, x - halfWidth, y + row, 2 * halfWidth + 1, 1, color);
    }
  }

  function drawRoom(ctx) {
    pixels(ctx, [
      [0, 0, 336, 224, colors.wall],
      [0, 0, 336, 12, colors.shadow],
      [0, 12, 336, 2, '#493153'],
      [321, 14, 15, 153, '#2b2039'],
      [319, 14, 2, 151, '#553a54'],
      [0, 153, 336, 8, '#251a30'],
      [13, 17, 199, 131, colors.outline],
      [17, 19, 191, 125, colors.trim],
      [20, 22, 185, 118, '#34284c'],
    ]);
  }

  function drawSkyline(ctx) {
    const skyBands = ['#3e325e', '#483762', '#58416e', '#684776', '#81547f',
      '#9b627f', '#b37387', '#c48691', '#d39b9d'];

    skyBands.forEach((color, index) => rect(ctx, 22, 24 + index * 12, 181, 12, color));

    pixelCircle(ctx, 134, 65, 33, '#996584');
    pixelCircle(ctx, 134, 65, 28, '#be808f');
    pixelCircle(ctx, 134, 65, 23, colors.peach);
    pixelCircle(ctx, 134, 64, 21, colors.gold);

    pixels(ctx, [
      [24, 65, 34, 2, '#8c6082'], [37, 67, 37, 2, '#8c6082'],
      [83, 77, 83, 2, '#ad738d'], [95, 79, 59, 2, '#ad738d'],
      [150, 55, 40, 2, '#895b80'], [160, 57, 36, 2, '#895b80'],
      [26, 91, 50, 2, '#c88791'], [167, 87, 35, 2, '#c88791'],
      [22, 108, 181, 30, '#63466e'],
    ]);

    // Position and height are local to the window. Lower layers sit in front.
    const towers = [
      [22, 15, 37], [38, 16, 28], [55, 23, 44], [80, 17, 33],
      [98, 13, 23], [112, 24, 41], [137, 16, 30], [154, 20, 48],
      [176, 13, 27], [190, 13, 36],
    ];

    towers.forEach(([left, width, height], index) => {
      const top = 139 - height;
      pixels(ctx, [
        [left, top, width, height, '#584165'],
        [left + 2, top - 3, width - 5, 3, '#584165'],
        [left + width - 3, top, 3, height, '#4b3757'],
      ]);

      for (let y = top + 5; y < 134; y += 5) {
        for (let x = left + 3; x < left + width - 4; x += 5) {
          const lit = (x * 7 + y * 11 + index) % 9;
          const color = lit < 3 ? '#f0ab91' : '#785778';
          rect(ctx, x, y, 2, 2, color);
        }
      }
    });

    pixels(ctx, [
      [64, 90, 1, 6, '#584165'], [160, 82, 1, 7, '#584165'],
      [22, 123, 15, 16, '#3d2e4d'], [42, 126, 27, 13, '#3d2e4d'],
      [147, 128, 29, 11, '#3d2e4d'], [181, 119, 22, 20, '#3d2e4d'],
      [21, 137, 184, 4, '#352742'], [19, 141, 189, 3, '#9d7084'],
      [12, 145, 201, 4, '#513650'], [15, 149, 194, 3, '#24192f'],
      [108, 22, 3, 119, '#3c2a48'], [111, 22, 1, 119, '#a26a88'],
    ]);
  }

  function drawWallDetails(ctx) {
    pixels(ctx, [
      [238, 27, 50, 42, colors.outline], [241, 30, 44, 36, '#77516d'],
      [243, 32, 40, 32, '#51405f'], [246, 35, 34, 26, '#614968'],
      [251, 54, 24, 3, '#996981'], [257, 48, 14, 6, '#996981'],
      [261, 43, 6, 5, colors.peach], [249, 39, 2, 2, colors.lavender],
      [275, 44, 2, 2, colors.lavender],
      [297, 51, 11, 12, '#86607d'], [298, 52, 9, 9, '#b88a94'],
      [300, 55, 5, 1, '#856079'], [300, 57, 4, 1, '#856079'],
    ]);
  }

  function drawDesk(ctx) {
    pixels(ctx, [
      [0, 170, 336, 54, '#281c36'], [20, 183, 24, 41, '#24182e'],
      [283, 183, 25, 41, '#21182d'], [287, 183, 6, 41, '#4c314c'],
      [0, 160, 336, 22, '#553651'], [0, 161, 336, 12, colors.desk],
      [0, 161, 336, 2, '#bd8085'], [0, 173, 336, 2, '#6e4560'],
      [0, 181, 336, 3, '#1e172b'], [0, 185, 336, 2, '#392440'],
      [15, 166, 34, 1, '#aa727e'], [55, 167, 22, 1, '#aa727e'],
      [205, 170, 44, 1, '#aa727e'], [267, 167, 41, 1, '#aa727e'],
      [7, 159, 40, 4, '#352640'], [12, 154, 33, 5, '#825475'],
      [12, 154, 33, 1, '#c5909e'], [17, 149, 32, 5, '#4d466b'],
      [17, 149, 32, 1, '#8e7aa9'], [21, 147, 27, 2, '#d8b6bb'],
      [31, 132, 3, 16, '#65527a'], [26, 129, 13, 14, '#483952'],
      [28, 130, 8, 9, '#806793'], [31, 132, 4, 4, colors.lavender],
    ]);
  }

  function drawMonitor(ctx) {
    pixels(ctx, [
      [211, 137, 26, 22, colors.outline], [216, 141, 13, 17, '#503858'],
      [203, 158, 46, 6, colors.outline], [208, 157, 35, 3, '#765272'],
      [171, 83, 107, 63, colors.outline], [174, 80, 101, 68, colors.outline],
      [176, 83, 97, 62, '#6e527f'], [177, 84, 94, 55, '#453758'],
      [180, 87, 89, 50, colors.screen], [182, 89, 85, 6, '#302846'],
      [182, 96, 15, 39, '#242139'], [198, 96, 1, 39, '#423655'],
      [263, 143, 4, 1, '#a788ca'], [185, 91, 2, 2, '#ff9d9f'],
      [189, 91, 2, 2, '#ce9fe8'], [193, 91, 2, 2, '#8164a4'],
      [184, 100, 8, 1, '#8772a5'], [184, 105, 11, 1, '#5e507a'],
      [184, 110, 7, 1, '#5e507a'], [184, 115, 9, 1, '#5e507a'],
      [184, 120, 8, 1, '#5e507a'],
    ]);

    const codeLines = [
      [[202, 10, '#ce9fe8'], [216, 19, '#91c9c0'], [238, 8, colors.peach]],
      [[206, 8, '#f2a6b0'], [217, 25, '#c399dc']],
      [[211, 14, '#91c9c0'], [228, 9, colors.peach], [240, 12, '#977ab7']],
      [[211, 10, '#c399dc'], [224, 23, colors.peach]],
      [[206, 20, '#91c9c0'], [229, 12, '#c399dc']],
      [[202, 7, '#977ab7']],
    ];

    codeLines.forEach((line, index) => {
      for (const [x, width, color] of line) rect(ctx, x, 101 + index * 5, width, 2, color);
    });
  }

  function drawLampAndMug(ctx) {
    pixels(ctx, [
      [284, 101, 34, 36, '#493348'], [279, 126, 43, 34, '#55394b'],
      [309, 87, 4, 71, colors.outline], [310, 90, 2, 67, '#ad7882'],
      [289, 83, 24, 4, colors.outline], [290, 84, 21, 2, '#c88687'],
      [284, 86, 15, 5, '#c78689'], [281, 90, 20, 5, '#e8a292'],
      [278, 95, 26, 5, '#f6b39c'], [277, 100, 28, 3, colors.gold],
      [297, 157, 25, 5, colors.outline], [302, 156, 15, 2, '#8b5a6f'],
      [266, 161, 23, 3, '#65425d'], [280, 152, 7, 7, '#553657'],
      [280, 154, 5, 3, '#c28f9c'], [267, 150, 15, 11, '#8a618c'],
      [269, 152, 10, 8, '#b887a8'], [267, 150, 15, 2, '#e4adba'],
      [270, 150, 9, 1, '#754b73'],
    ]);
  }

  function drawKeyboard(ctx) {
    pixels(ctx, [
      [155, 157, 44, 7, colors.outline], [159, 155, 37, 6, '#5e4a74'],
      [162, 156, 31, 1, '#c69def'], [157, 160, 40, 1, '#8b78ae'],
      [174, 162, 13, 1, '#b58edb'], [202, 163, 10, 4, '#51374f'],
      [204, 162, 6, 4, '#80709e'],
    ]);

    for (let x = 160; x < 195; x += 4) rect(ctx, x, 158, 2, 1, '#b794d5');
  }

  function drawDeveloper(ctx) {
    pixels(ctx, [
      // Layered white hair with a swept fringe and a flick at the crown.
      [94, 76, 19, 8, colors.outline], [85, 81, 37, 9, colors.outline],
      [80, 87, 48, 28, colors.outline], [76, 94, 8, 15, colors.outline],
      [85, 111, 40, 14, colors.outline], [108, 94, 23, 18, colors.outline],
      [79, 98, 40, 12, '#aaa7d1'], [83, 105, 30, 11, '#aaa7d1'],
      [88, 114, 20, 7, '#8987b6'], [84, 116, 8, 3, '#c8c9ec'],
      [91, 118, 5, 6, '#aaa7d1'], [82, 90, 44, 12, '#e3e6ff'],
      [87, 84, 33, 11, '#f5f7ff'], [96, 79, 15, 9, '#ffffff'],
      [91, 76, 9, 3, '#ffffff'], [88, 74, 6, 2, '#ffffff'],
      [78, 93, 15, 5, '#ffffff'], [75, 96, 7, 2, '#ffffff'],
      [84, 98, 6, 11, '#d1d6fa'], [80, 106, 5, 6, '#e3e6ff'],
      [77, 111, 6, 2, '#e3e6ff'], [94, 101, 7, 13, '#c8c9ec'],
      [100, 96, 8, 12, '#f5f7ff'], [104, 103, 4, 9, '#e3e6ff'],
      // Face and headphone band.
      [119, 97, 7, 18, '#c98b86'], [123, 103, 5, 6, colors.peach],
      [117, 114, 9, 8, '#9b626f'], [109, 119, 12, 9, '#b17179'],
      [125, 102, 2, 2, '#53304b'], [122, 113, 3, 1, '#72475e'],
      [97, 88, 16, 3, '#ad8dc5'], [94, 91, 4, 15, '#9979b5'],
      [111, 90, 4, 11, '#8b70ab'], [106, 100, 11, 17, colors.outline],
      [108, 101, 7, 14, '#8067a7'], [109, 104, 4, 8, '#aa86c8'],
      [115, 88, 9, 10, '#ffffff'], [122, 92, 7, 6, '#f5f7ff'],
      [127, 96, 5, 4, '#e3e6ff'], [117, 96, 5, 7, '#d1d6fa'],
      [117, 102, 3, 5, '#aaa7d1'], [110, 104, 3, 5, '#89f5ff'],
      // Boxy tee with dropped shoulders and a wide short sleeve.
      [94, 123, 26, 6, '#101019'], [82, 126, 50, 59, '#101019'],
      [73, 132, 64, 61, '#101019'], [76, 130, 20, 25, '#242332'],
      [85, 127, 16, 3, '#414055'], [100, 126, 18, 3, '#302f40'],
      [80, 134, 48, 44, '#191922'], [85, 131, 41, 5, '#242332'],
      [112, 154, 3, 24, '#101019'], [108, 178, 22, 3, '#302f40'],
      [132, 152, 17, 16, '#9b626f'], [140, 154, 24, 12, '#c98b86'],
      [145, 154, 17, 3, colors.peach], [160, 155, 10, 7, '#cd8c89'],
      [163, 154, 6, 2, colors.peach], [168, 156, 5, 4, '#cd8c89'],
      [119, 131, 19, 31, '#101019'], [124, 136, 20, 26, '#101019'],
      [121, 132, 14, 25, '#262634'], [130, 138, 12, 19, '#262634'],
      [129, 133, 6, 2, '#47465c'], [135, 136, 4, 3, '#47465c'],
      [122, 157, 20, 2, '#414055'],
      // Headset cord drapes over the tee and loops onto the desk.
      [111, 115, 2, 10, '#9786c8'], [113, 124, 2, 16, '#9786c8'],
      [115, 139, 2, 11, '#9786c8'], [117, 149, 2, 12, '#9786c8'],
      [119, 160, 2, 7, '#9786c8'], [121, 166, 3, 3, '#9786c8'],
      [124, 168, 10, 2, '#9786c8'], [134, 168, 14, 2, colors.outline],
      [147, 166, 3, 3, colors.outline], [149, 164, 7, 2, colors.outline],
      // Bent legs beneath the desktop, behind the near side of the chair.
      [109, 184, 63, 19, '#121021'], [159, 187, 19, 37, '#121021'],
      [136, 186, 33, 8, '#36304b'], [166, 189, 9, 35, '#282339'],
      [109, 190, 48, 17, '#121021'], [149, 193, 15, 31, '#121021'],
      [150, 198, 17, 26, '#121021'], [112, 192, 41, 11, '#39344e'],
      [126, 190, 24, 4, '#49405d'], [134, 189, 12, 2, '#65516e'],
      [150, 194, 9, 9, '#49405d'], [155, 197, 7, 27, '#39344e'],
      [159, 199, 4, 10, '#564866'], [154, 209, 5, 15, '#302a44'],
      [115, 201, 31, 4, '#27223b'], [143, 198, 9, 4, '#302a44'],
      // Shirt hem over the waist.
      [106, 181, 30, 14, '#101019'], [108, 179, 23, 12, '#191922'],
      [126, 182, 8, 6, '#191922'], [108, 190, 16, 2, '#302f40'],
      [124, 188, 9, 2, '#302f40'], [133, 190, 3, 5, '#39344e'],
      // Upholstered seat, frame and central support.
      [103, 204, 43, 12, '#141124'], [144, 206, 5, 8, '#141124'],
      [106, 206, 38, 6, '#503c67'], [109, 206, 32, 2, '#896595'],
      [141, 207, 5, 4, '#694e78'], [107, 212, 35, 2, '#322542'],
      [100, 215, 29, 4, '#141124'], [108, 219, 12, 5, '#141124'],
      [111, 219, 3, 5, '#514065'],
      // Chair back in the foreground.
      [66, 154, 43, 70, colors.outline], [60, 161, 48, 63, colors.outline],
      [65, 159, 38, 65, '#382b4e'], [66, 160, 34, 57, '#453459'],
      [69, 156, 33, 3, '#86628d'], [64, 162, 3, 47, '#694e78'],
      [72, 165, 24, 2, '#5f4870'], [68, 214, 40, 4, '#261d35'],
      [104, 173, 6, 51, '#2e233f'],
    ]);
  }

  // Cache the illustration so each animation frame only paints changing details.
  const background = document.createElement('canvas');
  background.width = canvas.width;
  background.height = canvas.height;
  const art = background.getContext('2d');
  drawRoom(art);
  drawSkyline(art);
  drawWallDetails(art);
  drawDesk(art);
  drawLampAndMug(art);
  drawMonitor(art);
  drawKeyboard(art);
  drawDeveloper(art);

  const stories = [...document.querySelectorAll('.stories article')];
  const choices = [...document.querySelectorAll('.chapters button')];
  const pin = document.querySelector('.studio-pin');
  const byte = new Image();
  const closed = new Image();
  let chapter = 0;
  let inView = true;
  const palette = ['#180e39', '#392573', '#7959c2', '#bb9bee', '#85ffff', '#ffbb9c'];

  function drawMonitorArt(seconds) {
    if (chapter === 0) {
      if (Math.floor(seconds * 2) % 2 === 0) rect(screen, 203, 130, 4, 2, colors.lavender);
      return;
    }
    rect(screen, 181, 96, 87, 40, colors.screen);
    if (chapter === 1) {
      palette.forEach((color, i) => {
        const x = 186 + i * 13;
        rect(screen, x, 103, 11, 24, color);
        if (i === Math.floor(seconds * 1.3) % palette.length)
          rect(screen, x, 129, 11, 2, '#fff');
      });
    } else {
      const sprite = seconds % 3.5 > 3.32 ? closed : byte;
      screen.imageSmoothingEnabled = false;
      if (sprite.naturalWidth) screen.drawImage(sprite, 203, 97, 44, 38);
    }
  }

  function drawFrame(seconds) {
    screen.clearRect(0, 0, canvas.width, canvas.height);
    screen.drawImage(background, 0, 0);

    stars.forEach(([x, y], index) => {
      const twinkle = Math.sin(seconds * 2 + index * 1.8);
      rect(screen, x, y, 1, 1, twinkle > 0.3 ? colors.gold : '#9f83ae');

      if (twinkle > 0.8 && index % 3 === 0) {
        rect(screen, x - 1, y, 3, 1, colors.gold);
        rect(screen, x, y - 1, 1, 3, colors.gold);
      }
    });

    drawMonitorArt(seconds);

    for (const delay of [0, 0.48]) {
      const rise = (seconds * 0.7 + delay) % 1;
      const x = 274 + Math.round(Math.sin(rise * 7) * 2);
      const y = 145 - Math.round(rise * 16);
      const color = rise < 0.5 ? '#cf9db0' : '#90647f';
      rect(screen, x, y, 2, 2, color);
    }
  }

  let animationId = 0;
  let previousTick;
  let elapsed = 0;
  let previousFrame = 0;

  function animate(timestamp) {
    elapsed += timestamp - (previousTick ?? timestamp);
    previousTick = timestamp;

    const frame = Math.floor(elapsed * frameRate / 1000);
    if (frame !== previousFrame) {
      drawFrame(frame / frameRate);
      previousFrame = frame;
    }

    animationId = requestAnimationFrame(animate);
  }

  function syncAnimation() {
    cancelAnimationFrame(animationId);
    previousTick = undefined;
    if (inView && !reducedMotion.matches && !document.hidden) {
      animationId = requestAnimationFrame(animate);
    }
  }

  if (stories.length) {
    byte.onload = closed.onload = () => drawFrame(elapsed / 1000);
    byte.src = 'assets/img/identitas/logo.png';
    closed.src = 'assets/img/identitas/kedip.png';
    const descriptions = [
      'Studio pixel DheTen dengan pemandangan kota saat senja',
      'Palet ungu, biru es, dan jingga di monitor studio',
      'Byte berkedip di monitor studio'
    ];
    function focusLine() {
      if (innerWidth > 850 || getComputedStyle(pin).position !== 'sticky')
        return innerHeight * .5;
      return (innerHeight + 70 + pin.offsetHeight) / 2;
    }
    function center(story) {
      const box = story.getBoundingClientRect();
      return box.top + box.height / 2;
    }
    function updateStory() {
      const focus = focusLine();
      const points = stories.map(center);
      const next = points.reduce((best, point, i) =>
        Math.abs(point - focus) < Math.abs(points[best] - focus) ? i : best, 0);
      const progress = Math.max(0, Math.min(1, (focus - points[0]) / (points[2] - points[0])));
      canvas.style.transform = reducedMotion.matches ? 'none' :
        'scale(' + (1 + 1.4 * progress * progress * (3 - 2 * progress)) + ')';
      if (chapter !== next) {
        chapter = next;
        choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === next)));
        canvas.setAttribute('aria-label', descriptions[next]);
        drawFrame(elapsed / 1000);
      }
    }
    choices.forEach((button, i) => button.addEventListener('click', () => {
      window.scrollBy({top: center(stories[i]) - focusLine(),
        behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    }));
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncAnimation();
      if (inView) updateStory();
    });
    observer.observe(canvas);
    window.addEventListener('scroll', () => { if (inView) updateStory(); }, {passive:true});
    window.addEventListener('resize', updateStory);
    reducedMotion.addEventListener('change', updateStory);
    updateStory();
  }

  reducedMotion.addEventListener('change', syncAnimation);
  document.addEventListener('visibilitychange', syncAnimation);
  if (canvas.dataset.pixelScene) {
    const studio = new Image();
    studio.onload = () => {
      art.clearRect(0, 0, canvas.width, canvas.height);
      art.drawImage(studio, 0, 0);
      drawFrame(elapsed / 1000);
    };
    studio.src = canvas.dataset.pixelScene;
  }
  drawFrame(0);
  syncAnimation();
})();
