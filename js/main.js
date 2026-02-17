const Game = {
    rubies: 100,
    hasDiamondMan: false,
    currentStage: 1,
    currentWave: 1,
    
    enemies: [
        { name: "Boar", hp: 7, maxHp: 7, dmg: 3, stage: 1 },
        { name: "Evil Mouse", hp: 10, maxHp: 10, dmg: 7, stage: 2 },
        { name: "Evil Bat", hp: 12, maxHp: 12, dmg: 10, stage: 3 },
        { name: "Evil Robot", hp: 17, maxHp: 17, dmg: 12, stage: 4 },
        { name: "Evil Skeleton", hp: 20, maxHp: 20, dmg: 17, stage: 5 },
        { name: "Giant Tree Monster", hp: 500, maxHp: 500, dmg: 40, stage: 20 }
    ],

    heroes: {
        stickman: { name: "Stick Man", hp: 30, maxHp: 30, dmg: 12, active: true },
        diamondman: { name: "Diamond Man", hp: 297, maxHp: 297, dmg: 50, active: false }
    },

    init: function() {
        this.setupEventListeners();
        this.updateUI();
        document.getElementById('btn-start').focus();
    },

    setupEventListeners: function() {
        document.addEventListener('keydown', (e) => {
            const focused = document.activeElement;
            
            switch(e.keyCode) {
                case 13: // Enter
                    if (focused.id === 'btn-start') this.startBattle();
                    if (focused.id === 'btn-shop') this.showScreen('shop-screen');
                    if (focused.id === 'btn-back-shop') this.showScreen('menu-screen');
                    if (focused.id === 'pkg-diamond') this.buyDiamondPackage();
                    if (document.getElementById('battle-screen').classList.contains('active')) this.playerAttack();
                    break;
                case 10009: // Tizen Back
                case 27: // ESC
                    this.showScreen('menu-screen');
                    break;
                case 38: // Up
                case 40: // Down
                    this.handleNavigation(e.keyCode);
                    break;
            }
        });
    },

    handleNavigation: function(key) {
        const focusables = Array.from(document.querySelectorAll('.screen.active .focusable'));
        let index = focusables.indexOf(document.activeElement);
        if (key === 40) index = (index + 1) % focusables.length;
        if (key === 38) index = (index - 1 + focusables.length) % focusables.length;
        focusables[index].focus();
    },

    showScreen: function(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(id).classList.add('active');
        const firstBtn = document.querySelector(`#${id} .focusable`);
        if (firstBtn) firstBtn.focus();
    },

    updateUI: function() {
        document.getElementById('ruby-count').innerText = this.rubies;
        document.getElementById('battle-rubies').innerText = this.rubies;
        document.getElementById('stage-num').innerText = this.currentStage;
        document.getElementById('wave-num').innerText = this.currentWave;
        
        if (this.hasDiamondMan) {
            document.getElementById('hero-diamondman').classList.remove('hidden');
            this.heroes.diamondman.active = true;
        }
    },

    startBattle: function() {
        this.showScreen('battle-screen');
        this.spawnEnemy();
    },

    spawnEnemy: function() {
        let enemyData = this.enemies.find(e => e.stage === this.currentStage) || this.enemies[0];
        if (this.currentStage === 20) enemyData = this.enemies[5];
        
        this.activeEnemy = { ...enemyData };
        const enemyEl = document.getElementById('active-enemy');
        enemyEl.querySelector('.label').innerText = this.activeEnemy.name;
        this.updateHpBar('active-enemy', this.activeEnemy.hp, this.activeEnemy.maxHp);
    },

    playerAttack: function() {
        // Stickman attacks
        this.activeEnemy.hp -= this.heroes.stickman.dmg;
        // Diamond man attacks if owned
        if (this.hasDiamondMan) this.activeEnemy.hp -= this.heroes.diamondman.dmg;

        if (this.activeEnemy.hp <= 0) {
            this.winWave();
        } else {
            this.enemyAttack();
        }
        this.updateHpBar('active-enemy', this.activeEnemy.hp, this.activeEnemy.maxHp);
    },

    enemyAttack: function() {
        const target = this.hasDiamondMan ? 'diamondman' : 'stickman';
        this.heroes[target].hp -= this.activeEnemy.dmg;
        this.updateHpBar(`hero-${target}`, this.heroes[target].hp, this.heroes[target].maxHp);

        if (this.heroes[target].hp <= 0) {
            alert("Game Over! Returning to menu.");
            location.reload();
        }
    },

    winWave: function() {
        this.rubies += 10;
        this.currentWave++;
        if (this.currentWave > 5) {
            this.currentWave = 1;
            this.currentStage++;
            if (this.currentStage === 21) {
                alert("You defeated the Giant Tree Monster!");
                this.showScreen('menu-screen');
                return;
            }
        }
        this.updateUI();
        this.spawnEnemy();
    },

    updateHpBar: function(id, current, max) {
        const percent = Math.max(0, (current / max) * 100);
        document.querySelector(`#${id} .hp-fill`).style.width = percent + '%';
    },

    buyDiamondPackage: function() {
        if (this.rubies >= 500) {
            this.rubies -= 500;
            this.rubies += 300; // Package includes 300 rubies
            this.hasDiamondMan = true;
            alert("Unlocked Diamond Man and Gear!");
            this.updateUI();
            this.showScreen('menu-screen');
        } else {
            alert("Not enough rubies!");
        }
    }
};

window.onload = () => Game.init();