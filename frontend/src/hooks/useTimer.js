import { useEffect, useState } from "react";
export function useTimer(game, reload) {
  const [remaining, setRemaining] = useState(0);
  useEffect(() => {
    if (!game || game.status !== "activa") return;
    const deadline = Date.now() + game.deadline - game.serverNow;
    function tick() {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (!left && (game.mode === "contrarreloj" || !game.feedback)) reload();
    }
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [game, reload]);
  return remaining;
}
