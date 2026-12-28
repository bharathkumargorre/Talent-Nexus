
(function () {
  'use strict';

  /* =====================================
     0. SETTINGS
  ===================================== */

  var reduce = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  var isMobile = window.matchMedia(
    '(max-width: 700px)'
  ).matches;

  var topBar = document.getElementById('top');
  var prog = document.getElementById('prog');

  var mouse = { x: 0, y: 0 };
  var scrollP = 0;
  var smoothP = 0;

  /* =====================================
     1. REVEAL ON SCROLL
  ===================================== */

  var items = [].slice.call(
    document.querySelectorAll('.reveal')
  );

  function shown(el) {
    if (el.classList.contains('in')) return;

    el.classList.add('in');

    setTimeout(function () {
      el.classList.add('done');
    }, 1400);

    var counter = el.querySelector('.count');

    if (counter) countUp(counter);
  }

  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          shown(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15
    });

    items.forEach(function (el) {
      io.observe(el);
    });
  } else {
    items.forEach(function (el) {
      el.classList.add('in', 'done');
    });
  }

  /* =====================================
     2. ANIMATED COUNTER
  ===================================== */

  function countUp(el) {
    if (reduce) return;

    var to = Number(el.dataset.to);

    if (!Number.isFinite(to)) return;

    var start = null;
    var duration = 1500;

    function step(time) {
      if (!start) start = time;

      var progress = Math.min(
        (time - start) / duration,
        1
      );

      var eased = 1 - Math.pow(1 - progress, 3);

      el.textContent = Math.round(to * eased);

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    el.textContent = '0';
    requestAnimationFrame(step);
  }

  /* =====================================
     3. WORD-BY-WORD HIGHLIGHT
  ===================================== */

  var scrub = document.querySelector('.scrub');
  var words = [];

  if (scrub) {
    scrub.innerHTML = scrub.textContent
      .trim()
      .split(/\s+/)
      .map(function (word) {
        return '<span class="w">' + word + '</span>';
      })
      .join(' ');

    words = [].slice.call(
      scrub.querySelectorAll('.w')
    );
  }

  /* =====================================
     4. 3D CARD TILT
  ===================================== */

  if (!reduce && matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('.tilt').forEach(function (el) {

      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();

        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;

        el.style.transform =
          'perspective(800px) ' +
          'rotateY(' + (x * 16) + 'deg) ' +
          'rotateX(' + (-y * 16) + 'deg) ' +
          'translateZ(16px)';
      });

      el.addEventListener('mouseleave', function () {
        el.style.transform = '';
      });

    });
  }

  /* =====================================
     5. SCROLL + MOUSE INTERACTIONS
  ===================================== */

  var big = document.querySelector('#hero .big');

  var render = function () {};

  function onScroll() {
    var y = window.scrollY;

    var height =
      document.documentElement.scrollHeight -
      window.innerHeight;

    scrollP = height > 0 ? y / height : 0;

    if (prog) {
      prog.style.width = (scrollP * 100) + '%';
    }

    if (topBar) {
      topBar.classList.toggle('solid', y > 40);
    }

    if (words.length) {
      var rect = scrub.getBoundingClientRect();

      var progress = reduce
        ? 1
        : Math.max(
            0,
            Math.min(
              1,
              (window.innerHeight * 0.85 - rect.top) /
              (window.innerHeight * 0.55)
            )
          );

      var count = Math.round(progress * words.length);

      words.forEach(function (word, index) {
        word.classList.toggle('lit', index < count);
      });
    }

    if (reduce) render();
  }

  window.addEventListener('scroll', onScroll, {
    passive: true
  });

  window.addEventListener('mousemove', function (e) {
    mouse.x = e.clientX / window.innerWidth - 0.5;
    mouse.y = e.clientY / window.innerHeight - 0.5;

    if (big && !reduce && window.scrollY < window.innerHeight) {
      big.style.transform =
        'rotateY(' + (mouse.x * 10) + 'deg) ' +
        'rotateX(' + (-mouse.y * 8) + 'deg)';
    }
  }, {
    passive: true
  });

  /* =====================================
     6. THREE.JS 3D BACKGROUND
  ===================================== */

  if (window.THREE) {
    try {
      var canvas = document.getElementById('bg');

      if (!canvas) throw new Error('Background canvas not found');

      var renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'low-power'
      });

      var pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        isMobile ? 1.25 : 1.75
      );

      renderer.setPixelRatio(pixelRatio);

      var scene = new THREE.Scene();

      scene.fog = new THREE.FogExp2(
        0x080607,
        0.04
      );

      var camera = new THREE.PerspectiveCamera(
        60,
        1,
        0.1,
        200
      );

      scene.add(
        new THREE.AmbientLight(0xffffff, 0.4)
      );

      var key = new THREE.PointLight(
        0xff2a3a,
        2.4,
        45
      );

      scene.add(key);

      var RED = 0xe0202f;
      var spinners = [];

      /* HERO 3D KNOT */

      var knot = new THREE.Group();

      knot.add(
        new THREE.Mesh(
          new THREE.TorusKnotGeometry(
            1.6,
            0.42,
            200,
            28
          ),
          new THREE.MeshStandardMaterial({
            color: 0x1b0b0d,
            metalness: 0.85,
            roughness: 0.28,
            emissive: 0x32060a
          })
        )
      );

      knot.add(
        new THREE.Mesh(
          new THREE.TorusKnotGeometry(
            1.64,
            0.46,
            110,
            14
          ),
          new THREE.MeshBasicMaterial({
            color: RED,
            wireframe: true,
            transparent: true,
            opacity: 0.4
          })
        )
      );

      scene.add(knot);

      /* FLOATING 3D SHAPES */

      var geometries = [
        new THREE.IcosahedronGeometry(1.1, 0),
        new THREE.OctahedronGeometry(1.2, 0),
        new THREE.BoxGeometry(1.6, 1.6, 1.6),
        new THREE.TorusGeometry(0.9, 0.3, 12, 32)
      ];

      var shapeCount = isMobile ? 6 : 10;

      for (var i = 0; i < shapeCount; i++) {
        var geometry = geometries[i % 4];
        var shape = new THREE.Group();

        shape.add(
          new THREE.Mesh(
            geometry,
            new THREE.MeshStandardMaterial({
              color: 0x160a0c,
              metalness: 0.8,
              roughness: 0.3,
              emissive: 0x1c0407
            })
          )
        );

        shape.add(
          new THREE.LineSegments(
            new THREE.EdgesGeometry(geometry),
            new THREE.LineBasicMaterial({
              color: i % 3 ? RED : 0xf6eeee
            })
          )
        );

        shape.position.set(
          (i % 2 ? 1 : -1) * (3 + Math.random() * 3),
          (Math.random() - 0.5) * 5,
          -8 - i * 5.5
        );

        shape.userData.speed = (Math.random() + 0.4) * 0.01;

        scene.add(shape);
        spinners.push(shape);
      }

      /* RED 3D RINGS */

      var ringCount = isMobile ? 4 : 7;

      for (var k = 0; k < ringCount; k++) {
        var ring = new THREE.Mesh(
          new THREE.TorusGeometry(
            5.5,
            0.03,
            8,
            90
          ),
          new THREE.MeshBasicMaterial({
            color: RED,
            transparent: true,
            opacity: 0.55
          })
        );

        ring.position.z = -5 - k * 8.5;
        scene.add(ring);
      }

      /* PARTICLE SYSTEM */

      var particleCount = isMobile ? 350 : 900;
      var positions = new Float32Array(particleCount * 3);

      for (var p = 0; p < particleCount; p++) {
        positions[p * 3] =
          (Math.random() - 0.5) * 34;

        positions[p * 3 + 1] =
          (Math.random() - 0.5) * 20;

        positions[p * 3 + 2] =
          14 - Math.random() * 90;
      }

      var particleGeometry = new THREE.BufferGeometry();

      particleGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3)
      );

      var particles = new THREE.Points(
        particleGeometry,
        new THREE.PointsMaterial({
          color: 0xff5a64,
          size: 0.07,
          transparent: true,
          opacity: 0.8,
          sizeAttenuation: true
        })
      );

      scene.add(particles);

      /* RESPONSIVE RESIZE */

      function resize() {
        var width = window.innerWidth;
        var height = window.innerHeight;

        renderer.setSize(width, height, false);

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        var wide = width > 900;

        knot.position.set(
          wide ? 3.3 : 0,
          wide ? 0 : 1.2,
          0
        );

        knot.scale.setScalar(
          wide ? 1 : 0.75
        );

        if (reduce) render();
      }

      /* ANIMATION RENDERER */

      var clock = new THREE.Clock();

      render = function () {
        var time = clock.getElapsedTime();

        smoothP += (scrollP - smoothP) * 0.06;

        var z = 6 - smoothP * 66;

        camera.position.set(
          Math.sin(smoothP * 7) * 1.4 + mouse.x * 1.2,
          Math.cos(smoothP * 5) * 0.7 - mouse.y * 0.8,
          z
        );

        camera.lookAt(
          camera.position.x * 0.3,
          camera.position.y * 0.3,
          z - 8
        );

        camera.rotation.z =
          Math.sin(smoothP * 9) * 0.05;

        key.position.set(
          camera.position.x + 2,
          camera.position.y + 2,
          z - 2
        );

        knot.rotation.x = time * 0.25;
        knot.rotation.y = time * 0.35;

        spinners.forEach(function (shape) {
          shape.rotation.x += shape.userData.speed;
          shape.rotation.y += shape.userData.speed * 1.4;
        });

        particles.rotation.z = time * 0.01;

        renderer.render(scene, camera);
      };

      /* ANIMATION CONTROL */

      var animationId = null;

      function loop() {
        if (document.hidden) {
          animationId = null;
          return;
        }

        render();

        animationId = requestAnimationFrame(loop);
      }

      function startAnimation() {
        if (
          !reduce &&
          !document.hidden &&
          animationId === null
        ) {
          animationId = requestAnimationFrame(loop);
        }
      }

      function stopAnimation() {
        if (animationId !== null) {
          cancelAnimationFrame(animationId);
          animationId = null;
        }
      }

      document.addEventListener(
        'visibilitychange',
        function () {
          if (document.hidden) {
            stopAnimation();
          } else {
            startAnimation();
          }
        }
      );

      /* INITIALIZE THREE.JS */

      window.addEventListener('resize', resize, {
        passive: true
      });

      resize();

      if (reduce) {
        render();
      } else {
        startAnimation();
      }

    } catch (error) {
      var background = document.getElementById('bg');

      if (background) {
        background.style.display = 'none';
      }

      console.error(
        'Three.js initialization failed:',
        error
      );
    }
  }

  /* =====================================
     7. INITIALIZE WEBSITE
  ===================================== */

  onScroll();

})();
