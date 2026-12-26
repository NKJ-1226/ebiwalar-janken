
// @NKJ-1226 version 1.0.0 2026/12/26
// バトル時処理

import { MOVES, INITIAL_HP } from "./data.js";

// 行動順判定処理
export function determineActionOrder(
    playerMove, cpuMove, random = Math.random
) {
    // プレイヤー側の優先度を取得
    const playerPriority = MOVES[playerMove].priority;

    // CPU側の優先度を取得
    const cpuPriority = MOVES[cpuMove].priority;

    // 優先度が『プレイヤー側　＞　CPU側』の場合
    if (playerPriority > cpuPriority) {
        // プレイヤー側が先に行動する
        return ["player", "cpu"];
    }

    // 優先度が『CPU側　＞　プレイヤー側』の場合
    if (cpuPriority > playerPriority) {
        // CPU側が先に行動する
        return ["cpu", "player"];
    }

    // 優先度が『CPU側　＝　プレイヤー側』の場合
    // 50％の確率で先攻を決定する
    return random() < 0.5 ? ["player", "cpu"] : ["cpu", "player"];
}

// ダメージ計算処理
export function applyDamage(currentHp, damage) {

    // ダメージを受けた後の計算処理
    return Math.max(0, currentHp - damage);
}

// 戦闘不能判定処理
export function isFainted(currentHp) {

    // HPが0かどうかの判定
    return currentHp === 0;
}

// バトル初期化処理
export function initializeBattle() {

    return {
        // プレイヤー側の初期HP
        playerHp: INITIAL_HP,

        // CPU側の初期HP
        cpuHp: INITIAL_HP,

        // ターン数
        turnCount: 1,

        // バトル終了フラグ
        isBattleOver: false,

        // 勝者
        winner: null
    };
}

// CPU技選択処理
export function selectCpuMove(random = Math.random) {

    // 技マスタから技キー一覧を取得する
    const moveKeys = Object.keys(MOVES);

    // ランダムに決定する
    const randomIndex = Math.floor(
        random() * moveKeys.length
    );

    // 技キーを返却
    return moveKeys[randomIndex];
}

// 技成功・失敗判定処理
export function judgeMoveSuccess(
    move, opponentMove, currentHp, receivedDamage, flinched
) {

    // 判定結果の初期化処理
    const result = {
        // 技成功フラグ
        success: false,

        // 与ダメージ
        damage: 0,

        // 相手をひるませるフラグ
        causesFlinch: false,

        // 技失敗理由
        failureReason: null
    };

    // 戦闘不能判定処理
    if (isFainted(currentHp)) {
        result.failureReason = "FAINTED";
        return result;
    }

    // ひるみ判定処理
    if (flinched) {
        result.failureReason = "FLINCHED";
        return result;
    }

    // はやてがえしの成功・失敗判定処理
    if (move === "UPPER_HAND") {

        // 相手が先制攻撃技以外を選択した場合
        if (MOVES[opponentMove].priority <= 0) {
            result.failureReason = "NO_PRIORITY_MOVE";
            return result;
        }

        // 相手をひるませる
        result.causesFlinch = true;
    }

    // きあいパンチの成功・失敗判定処理
    if (move === "FOCUS_PUNCH") {

        // 行動前にダメージを受けた場合
        if (receivedDamage > 0) {
            result.failureReason = "RECEIVED_DAMAGE";
            return result;
        }
    }

    // 技成功時の判定処理結果を設定する
    result.success = true;
    result.damage = MOVES[move].power;

    // 判定処理結果を返却
    return result;
}

// バトル勝敗判定処理
export function judgeBattleResult(playerHp, cpuHp) {

    // プレイヤー側が戦闘不能の場合
    if (isFainted(playerHp)) {
        return {
            // CPU側の勝利
            isBattleOver: true,
            winner: "cpu"
        };
    }

    // CPU側が戦闘不能の場合
    if (isFainted(cpuHp)) {
        return {
            // プレイヤー側の勝利
            isBattleOver: true,
            winner: "player"
        };
    }

    // 双方が戦闘可能の場合
    return {
        // バトル継続
        isBattleOver: false,
        winner: null
    };
}

// ターン実行処理
export function executeTurn(
    battleState, playerMove, cpuMove = null, random = Math.random
) {

    // バトルが終了している場合は実行しない
    if (battleState.isBattleOver) {
        return null;
    }

    // バトル情報を複製
    const nextState = { ...battleState };

    // CPU側の技を選択
    if (cpuMove === null) {
        cpuMove = selectCpuMove(random);
    }

    // 双方の選択技を保持する
    const selectedMoves = {
        player: playerMove,
        cpu: cpuMove
    };

    // 行動順を決定する
    const actionOrder = determineActionOrder(
        playerMove,
        cpuMove,
        random
    );

    // 被ダメージ情報の初期化処理
    const receivedDamage = {
        player: 0,
        cpu: 0
    };

    // ひるみ情報の初期化処理
    const flinched = {
        player: false,
        cpu: false
    };

    // 技判定結果の初期化
    const results = {
        player: null,
        cpu: null
    };

    // 行動履歴の初期化処理
    const actions = [];

    // 行動順に従って処理を実行する
    for (const actor of actionOrder) {

        // 相手側の情報を取得する
        const opponent =
            actor === "player" ? "cpu" : "player";

        // HP情報を取得
        const actorHpKey = `${actor}Hp`;
        const opponentHpKey = `${opponent}Hp`;

        // 技成功・失敗判定処理
        const result = judgeMoveSuccess(
            selectedMoves[actor],
            selectedMoves[opponent],
            nextState[actorHpKey],
            receivedDamage[actor],
            flinched[actor]
        );

        // 技判定結果を保持
        results[actor] = result;

        // 技が成功した場合
        if (result.success) {

            // ダメージ反映前のHPを取得する
            const previousHp =
                nextState[opponentHpKey];

            // 相手側のHPを更新する
            nextState[opponentHpKey] = applyDamage(
                previousHp,
                result.damage
            );

            // 実際の被ダメージを保持する
            receivedDamage[opponent] +=
                previousHp - nextState[opponentHpKey];

            // ひるみを反映する
            if (result.causesFlinch) {
                flinched[opponent] = true;
            }
        }

        // 行動履歴を保持する
        actions.push({
            actor: actor,
            move: selectedMoves[actor],
            ...result,
            playerHp: nextState.playerHp,
            cpuHp: nextState.cpuHp
        });

        // バトル勝敗判定処理
        const battleResult = judgeBattleResult(
            nextState.playerHp,
            nextState.cpuHp
        );

        // 勝敗判定結果を反映する
        nextState.isBattleOver =
            battleResult.isBattleOver;

        nextState.winner = battleResult.winner;

        // バトル終了時は後続処理を中止する
        if (nextState.isBattleOver) {
            break;
        }
    }

    // バトル継続時はターン数を加算
    if (!nextState.isBattleOver) {
        nextState.turnCount++;
    }

    // ターン実行結果を返却
    return {
        battleState: nextState,
        playerMove: playerMove,
        cpuMove: cpuMove,
        actionOrder: actionOrder,
        results: results,
        flinched: flinched,
        actions: actions
    };
}
