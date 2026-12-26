// @NKJ-1226 version 1.0.0 2026/12/26
// 定数・技マスタ

// 初期HP設定
export const INITIAL_HP = 300;

// 技マスタ
export const MOVES = Object.freeze ({
    MACH_PUNCH: Object.freeze({
        // 技名
        name: "マッハパンチ",
        // 技威力
        power: 40,
        // 優先度
        priority: 1
    }),

    UPPER_HAND: Object.freeze({
        // 技名
        name: "はやてがえし",
        // 技威力
        power: 65,
        // 優先度
        priority: 3
    }),

    FOCUS_PUNCH: Object.freeze({
        // 技名
        name: "きあいパンチ",
        // 技威力
        power: 150,
        // 優先度
        priority: -3
    })

})