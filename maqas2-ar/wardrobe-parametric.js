// Parametric wardrobe builder for Three.js.
//
// The three driving variables are widthCm, depthCm and heightCm.
// Every panel, door, shelf and handle position/size below is derived from
// those variables, so changing one variable rebuilds the whole wardrobe at
// the new size. Units inside the scene are metres; the origin is at the
// centre of the wardrobe footprint, on the floor. Front faces +Z.

function buildWardrobe(THREE, options = {}) {
  const {
    widthCm = 120,
    depthCm = 60,
    heightCm = 220,
    panelThicknessCm = 1.8,
    doorOpen = 0, // 0 = closed, 1 = fully open (for display only)
  } = options;

  if (!(widthCm > 30 && depthCm > 25 && heightCm > 80)) {
    throw new Error(`Invalid wardrobe dimensions: ${widthCm} x ${depthCm} x ${heightCm} cm`);
  }

  const W = widthCm / 100;
  const D = depthCm / 100;
  const H = heightCm / 100;
  const t = panelThicknessCm / 100;

  const footH = 0.08;              // plinth/feet height, included in H
  const handleDepth = 0.03;        // handles are included in overall depth
  const doorT = 0.02;
  const bodyFrontZ = D / 2 - handleDepth - doorT;
  const bodyDepth = D - handleDepth - doorT;
  const bodyCenterZ = -D / 2 + bodyDepth / 2;
  const carcassH = H - footH;
  const innerW = W - 2 * t;
  const innerH = carcassH - 2 * t;
  const innerBottomY = footH + t;
  const innerTopY = H - t;

  const materials = {
    lacquer: new THREE.MeshStandardMaterial({ color: 0xf7f3ec, roughness: 0.34, metalness: 0.03 }),
    interior: new THREE.MeshStandardMaterial({ color: 0xe9ddcb, roughness: 0.72, metalness: 0.0 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc79a3f, roughness: 0.28, metalness: 0.9 }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xb9cdd1, roughness: 0.08, metalness: 0.95 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x3a332c, roughness: 0.55, metalness: 0.15 }),
  };

  const wardrobe = new THREE.Group();
  wardrobe.name = `Wardrobe_${widthCm}x${depthCm}x${heightCm}cm`;
  wardrobe.userData.params = { widthCm, depthCm, heightCm, panelThicknessCm };

  function addBox(parent, name, w, h, d, x, y, z, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // --- Feet / plinth (inside the overall footprint and height) -------------
  const footInset = 0.045;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(
        wardrobe, 'Foot', 0.055, footH, 0.055,
        sx * (W / 2 - footInset), footH / 2, sz * (D / 2 - footInset),
        materials.dark,
      );
    }
  }
  addBox(wardrobe, 'Plinth', W - 0.09, footH * 0.72, 0.025,
    0, footH * 0.46, D / 2 - handleDepth - doorT - 0.035, materials.lacquer);

  // --- Carcass --------------------------------------------------------------
  // Side panels define the exact overall width.
  for (const sx of [-1, 1]) {
    addBox(
      wardrobe, sx < 0 ? 'LeftSidePanel' : 'RightSidePanel',
      t, carcassH, bodyDepth,
      sx * (W / 2 - t / 2), footH + carcassH / 2, bodyCenterZ,
      materials.lacquer,
    );
  }
  // Top panel defines the exact overall height; bottom panel sits on feet.
  addBox(wardrobe, 'TopPanel', innerW, t, bodyDepth,
    0, H - t / 2, bodyCenterZ, materials.lacquer);
  addBox(wardrobe, 'BottomPanel', innerW, t, bodyDepth,
    0, footH + t / 2, bodyCenterZ, materials.interior);
  // Back panel defines the exact overall depth at the rear.
  addBox(wardrobe, 'BackPanel', innerW, innerH, 0.012,
    0, innerBottomY + innerH / 2, -D / 2 + 0.006, materials.interior);
  // Slim cornice, kept inside the width/height envelope.
  addBox(wardrobe, 'Cornice', W, 0.035, 0.025,
    0, H - 0.0175, bodyFrontZ - 0.0125, materials.gold);

  // --- Interior layout, derived from the inner dimensions -------------------
  const shelfDepth = bodyDepth - 0.07;
  const shelfZ = bodyCenterZ + 0.01;
  const drawerZoneH = Math.min(0.52, innerH * 0.28);

  // Central divider on wider wardrobes.
  const hasDivider = W >= 1.05;
  if (hasDivider) {
    addBox(wardrobe, 'CentreDivider', t, innerH, shelfDepth,
      0, innerBottomY + innerH / 2, shelfZ, materials.interior);
  }

  // Shelves in the left bay (or across the full width when narrow).
  const shelfBayW = hasDivider ? innerW / 2 - t / 2 : innerW;
  const shelfBayX = hasDivider ? -(innerW / 4 + t / 4) : 0;
  const shelfCount = Math.max(2, Math.round(innerH / 0.42));
  for (let i = 1; i <= shelfCount; i++) {
    const y = innerBottomY + drawerZoneH + (innerH - drawerZoneH) * (i / (shelfCount + 0.35));
    if (y > innerTopY - 0.12) break;
    addBox(wardrobe, `Shelf_${i}`, shelfBayW - 0.012, 0.018, shelfDepth,
      shelfBayX, y, shelfZ, materials.interior);
  }

  // Hanging rail in the right bay (or full width when narrow).
  const railBayW = hasDivider ? innerW / 2 - t / 2 : innerW;
  const railBayX = hasDivider ? innerW / 4 + t / 4 : 0;
  const railY = innerTopY - 0.14;
  const rail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, railBayW - 0.03, 24),
    materials.gold,
  );
  rail.name = 'HangingRail';
  rail.rotation.z = Math.PI / 2;
  rail.position.set(railBayX, railY, shelfZ);
  rail.castShadow = true;
  wardrobe.add(rail);

  // Two drawers along the bottom, split by the divider when present.
  const drawerBays = hasDivider
    ? [{ x: shelfBayX, w: shelfBayW }, { x: railBayX, w: railBayW }]
    : [{ x: 0, w: innerW }];
  for (const bay of drawerBays) {
    for (let row = 0; row < 2; row++) {
      const drawerH = drawerZoneH / 2 - 0.018;
      const y = innerBottomY + drawerZoneH / 2 + (row - 0.5) * (drawerZoneH / 2);
      addBox(wardrobe, 'DrawerFront', bay.w - 0.025, drawerH, 0.018,
        bay.x, y, bodyFrontZ - 0.028, materials.lacquer);
      addBox(wardrobe, 'DrawerGoldLine', bay.w - 0.09, 0.012, 0.008,
        bay.x, y + drawerH / 2 - 0.035, bodyFrontZ - 0.016, materials.gold);
    }
  }

  // --- Doors ----------------------------------------------------------------
  // Door count follows width: 1 door under 90 cm, 2 doors to 149 cm,
  // 3 doors from 150 cm. Door widths/gaps are computed from W.
  const doorCount = widthCm >= 150 ? 3 : widthCm >= 90 ? 2 : 1;
  const doorGap = 0.006;
  const doorAreaW = W - 0.012;
  const doorW = (doorAreaW - doorGap * (doorCount - 1)) / doorCount;
  const doorH = carcassH - 0.055;
  const doorCenterY = footH + 0.012 + doorH / 2;
  const doorFrontZ = D / 2 - handleDepth;
  const doorCenterZ = doorFrontZ - doorT / 2;
  const openAngle = THREE.MathUtils.clamp(doorOpen, 0, 1) * THREE.MathUtils.degToRad(105);

  for (let i = 0; i < doorCount; i++) {
    const doorLeftX = -doorAreaW / 2 + i * (doorW + doorGap);
    const hingeOnLeft = i === 0 || (doorCount === 3 && i === 1);
    const hingeX = hingeOnLeft ? doorLeftX : doorLeftX + doorW;
    const direction = hingeOnLeft ? 1 : -1;

    const hinge = new THREE.Group();
    hinge.name = `Door_${i + 1}_Hinge`;
    hinge.position.set(hingeX, 0, doorCenterZ);
    hinge.rotation.y = -direction * openAngle;
    wardrobe.add(hinge);

    const localDoorX = direction * doorW / 2;
    const isMirrorDoor = doorCount > 1 && i === doorCount - 1;
    addBox(hinge, `Door_${i + 1}`, doorW, doorH, doorT,
      localDoorX, doorCenterY, 0, isMirrorDoor ? materials.mirror : materials.lacquer);

    // Inset gold trim rectangle on the door face.
    const trimInsetX = Math.min(0.075, doorW * 0.16);
    const trimInsetY = 0.11;
    const trimW = doorW - 2 * trimInsetX;
    const trimH = doorH - 2 * trimInsetY;
    const trimZ = doorT / 2 + 0.002;
    const trimT = 0.009;
    addBox(hinge, 'DoorGoldTrimTop', trimW, trimT, 0.004, localDoorX, doorCenterY + trimH / 2, trimZ, materials.gold);
    addBox(hinge, 'DoorGoldTrimBottom', trimW, trimT, 0.004, localDoorX, doorCenterY - trimH / 2, trimZ, materials.gold);
    addBox(hinge, 'DoorGoldTrimLeft', trimT, trimH, 0.004, localDoorX - trimW / 2, doorCenterY, trimZ, materials.gold);
    addBox(hinge, 'DoorGoldTrimRight', trimT, trimH, 0.004, localDoorX + trimW / 2, doorCenterY, trimZ, materials.gold);

    // Vertical bar handle near the opening edge. Its front face is exactly
    // at z = D/2, so the measured depth includes the handle.
    const handleX = direction * (doorW - 0.055);
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, Math.min(0.62, doorH * 0.34), 24),
      materials.gold,
    );
    handle.name = `Door_${i + 1}_Handle`;
    handle.position.set(handleX, doorCenterY + 0.08, doorT / 2 + handleDepth - 0.011);
    handle.castShadow = true;
    hinge.add(handle);
    for (const dy of [-0.24, 0.24]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.007, 0.007, handleDepth - 0.008, 16),
        materials.gold,
      );
      post.name = 'HandlePost';
      post.rotation.x = Math.PI / 2;
      post.position.set(handleX, doorCenterY + 0.08 + dy, doorT / 2 + (handleDepth - 0.008) / 2);
      hinge.add(post);
    }
  }

  wardrobe.userData.doorCount = doorCount;
  return wardrobe;
}

// Measure the real bounding box of a built wardrobe, in centimetres.
function measureWardrobeCm(THREE, wardrobe) {
  wardrobe.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(wardrobe);
  const size = box.getSize(new THREE.Vector3());
  return {
    widthCm: size.x * 100,
    depthCm: size.z * 100,
    heightCm: size.y * 100,
    min: box.min,
    max: box.max,
  };
}

