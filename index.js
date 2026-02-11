function clearScreen() {
  ctx.fillsStyle = BACKGROUND;
  canvas.width = Math.min(window.innerWidth, window.innerHeight);
  canvas.height = Math.min(window.innerWidth, window.innerHeight);

  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawPoint(p) {
  const pointSize = 1;
  ctx.fillStyle = FOREGROUND;
  ctx.fillRect(p.x - pointSize/2, p.y - pointSize/2, pointSize, pointSize);
}

function drawNormalizedPoint(p) {
  const normalizedPoint = normalizedPointToScreen(p)
  drawPoint(normalizedPoint);
}

function normalizedPointToScreen(p) {
  return {
    x: (p.x + 1) * .5 * canvas.width,
    y: (-p.y + 1) * .5 * canvas.height
  };
}

function projectNormalizedPoint(p) {
  return {
    x: p.x / p.z,
    y: p.y / p.z
  };
}

function translateZ(p, distance) {
  return {...p, z: p.z + distance}
}

function draw3DNormalizedPoints(geometryData, transformFunc) {
  for(const p of geometryData.vs) {
    const t = transformFunc(p);
    if(t.z > 0) {
      drawNormalizedPoint(projectNormalizedPoint(t));
    }
  }
}

function draw3DNormalizedFaces(geometryData, transformFunc) {
  for(face of geometryData.fs) {
    for (let i = 0; i < face.length; i++) {
      t1 = transformFunc(geometryData.vs[face[i]]);
      t2 = transformFunc(geometryData.vs[face[(i + 1) % face.length]]);
      if (t1.z > 0 && t2.z > 0) {
        drawNormalizedPoint(projectNormalizedPoint(t1));
        drawLine(projectNormalizedPoint(t1), projectNormalizedPoint(t2));
      }
    }
  }
}

function rotateX(p, angle) {
  const result = {
    x: p.x,
    y: p.z*Math.sin(angle) + p.y*Math.cos(angle),
    z: p.z*Math.cos(angle) - p.y*Math.sin(angle)
  };
  return result;
}

function rotateY(p, angle) {
  const result = {
    x: p.x*Math.cos(angle) - p.z*Math.sin(angle),
    y: p.y,
    z: p.x*Math.sin(angle) + p.z*Math.cos(angle)
  };
  return result;
}

function rotateZ(p, angle) {
  const result = {
    x: p.x*Math.cos(angle) - p.y*Math.sin(angle),
    y: p.x*Math.sin(angle) + p.y*Math.cos(angle),
    z: p.z
  };
  return result;
}

function translate(p, {x, y, z}){
  return {
    x: p.x + x,
    y: p.y + y,
    z: p.z + z,
  }
}

function scale(p, { x, y, z }) {
  return {
    x: p.x * x,
    y: p.y * y,
    z: p.z * z,
  }
}

function drawLine(p1, p2) {
  s1 = normalizedPointToScreen(p1);
  s2 = normalizedPointToScreen(p2);

  ctx.lineWidth = .3;
  ctx.strokeStyle = FOREGROUND;
  ctx.beginPath();
  ctx.moveTo(s1.x, s1.y);
  ctx.lineTo(s2.x, s2.y);
  ctx.stroke();
}

function animate() {
  // update
  if (!paused) {
    angle += (R / 10) / FRAME_RATE;
  }

  // draw
  clearScreen();
  draw3DNormalizedFaces(planeGeometryData, (p) => {

    // TODO: generalize animations
    // remove yOffset to render models accurately
    /// const yOffset = 3*Math.sin(.3*(p.x) + angle) + 3*Math.sin(.3*(p.z) + angle);
    const yOffset = 3*Math.sin((Math.sqrt(p.x**2 + p.z**2)*.3) - 5*angle);
    return translate(rotateX(rotateY(scale(p, { x: 1, y: 1, z: 1 }), angle/3), R/12), { x: 0, y: 5 + yOffset, z: 40})
  });

  setTimeout(() => {
    animate()
  }, 1000/FRAME_RATE);
}

// set global variables and such here
function init() {
  window.paused = false;
  window.angle = 0;
  window.BACKGROUND = 'black';
  window.FOREGROUND = 'white';
  window.FRAME_RATE = 60;
  window.R = 2*Math.PI;
  window.ctx = canvas.getContext("2d");

  onkeydown = (e) => {

    switch (e.code) {
      case 'Space':
        paused = !paused;
        break;
      case 'ArrowRight':
        angle += R / 100;
        break;
      case 'ArrowLeft':
        angle -= R / 100;
        break;
    }
  };
}

function main() {
  init();
  clearScreen();
  animate();
}

main();

