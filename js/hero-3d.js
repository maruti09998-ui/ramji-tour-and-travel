document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    // Basic setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b2e59); // Matches brand-blue
    scene.fog = new THREE.FogExp2(0x0b2e59, 0.02);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    // Position camera to look down at the car from slightly behind
    camera.position.set(0, 5, 12);

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    // Objects Group (for moving the world towards the camera)
    const world = new THREE.Group();
    scene.add(world);

    // 1. Create Road
    const roadGeometry = new THREE.PlaneGeometry(12, 120);
    const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.8 });
    const road = new THREE.Mesh(roadGeometry, roadMaterial);
    road.rotation.x = -Math.PI / 2;
    road.position.z = -40;
    road.receiveShadow = true;
    world.add(road);

    // Road Lines
    const lines = [];
    const lineGeo = new THREE.PlaneGeometry(0.3, 3);
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let i = 0; i < 15; i++) {
        const line = new THREE.Mesh(lineGeo, lineMat);
        line.rotation.x = -Math.PI / 2;
        line.position.y = 0.02; // slightly above road
        line.position.z = -i * 8;
        lines.push(line);
        world.add(line);
    }

    // 2. Create Car
    const car = new THREE.Group();
    
    // Car body
    const bodyGeo = new THREE.BoxGeometry(2.4, 1, 4.5);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xff6b35 }); // brand-orange
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 1;
    body.castShadow = true;
    car.add(body);

    // Car top
    const topGeo = new THREE.BoxGeometry(1.8, 0.8, 2.5);
    const topMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const top = new THREE.Mesh(topGeo, topMat);
    top.position.y = 1.9;
    top.position.z = -0.3;
    top.castShadow = true;
    car.add(top);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const wheelPositions = [
        [-1.3, 0.5, 1.4],
        [1.3, 0.5, 1.4],
        [-1.3, 0.5, -1.4],
        [1.3, 0.5, -1.4]
    ];
    
    wheelPositions.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(...pos);
        wheel.castShadow = true;
        car.add(wheel);
    });

    scene.add(car);
    car.position.z = 4; // Place car closer to camera

    // 3. Create Scenery (Trees / Mountains)
    const sceneries = [];
    const createScenery = (x, z) => {
        const type = Math.random() > 0.5 ? 'tree' : 'rock';
        let mesh;
        
        if (type === 'tree') {
            const group = new THREE.Group();
            // trunk
            const trunk = new THREE.Mesh(
                new THREE.CylinderGeometry(0.3, 0.4, 1.5),
                new THREE.MeshStandardMaterial({ color: 0x4a3b2c })
            );
            trunk.position.y = 0.75;
            trunk.castShadow = true;
            group.add(trunk);
            // leaves
            const leaves = new THREE.Mesh(
                new THREE.ConeGeometry(1.5, 3, 5),
                new THREE.MeshStandardMaterial({ color: 0x2e5c3a, flatShading: true })
            );
            leaves.position.y = 2.5;
            leaves.castShadow = true;
            group.add(leaves);
            mesh = group;
        } else {
            // rock/small mountain
            const size = 1.5 + Math.random() * 3;
            mesh = new THREE.Mesh(
                new THREE.DodecahedronGeometry(size, 0),
                new THREE.MeshStandardMaterial({ color: 0x888888, flatShading: true })
            );
            mesh.position.y = size * 0.4;
            mesh.castShadow = true;
        }

        mesh.position.x = x;
        mesh.position.z = z;
        world.add(mesh);
        sceneries.push(mesh);
    };

    // Populate initial scenery
    for(let i=0; i<40; i++) {
        const x = (Math.random() * 30 + 8) * (Math.random() > 0.5 ? 1 : -1);
        const z = -Math.random() * 100 + 10;
        createScenery(x, z);
    }

    // Ground plane (outside road)
    const groundGeo = new THREE.PlaneGeometry(300, 300);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x071e3b }); // darker blue
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.1;
    ground.receiveShadow = true;
    world.add(ground);

    // Animation Loop
    const speed = 0.6;
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        // Simulate car bounce
        car.position.y = Math.sin(time * 20) * 0.05;

        // Move road lines
        lines.forEach(line => {
            line.position.z += speed;
            if (line.position.z > 10) {
                line.position.z = -110;
            }
        });

        // Move sceneries
        sceneries.forEach(scenery => {
            scenery.position.z += speed;
            if (scenery.position.z > 15) {
                scenery.position.z = -90;
                scenery.position.x = (Math.random() * 30 + 8) * (Math.random() > 0.5 ? 1 : -1);
            }
        });

        // Gentle camera sway
        camera.position.x = Math.sin(time * 0.5) * 2;
        camera.lookAt(car.position);

        renderer.render(scene, camera);
    }

    animate();

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
});
