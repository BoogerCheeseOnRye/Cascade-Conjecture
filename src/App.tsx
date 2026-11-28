import { useState } from "react";
import MainMenu from "./components/MainMenu";
import GameBoard from "./components/GameBoard";
import CardBrowser from "./components/CardBrowser";

type GameScreen = "menu" | "game" | "browser";

export default function App() {
  const [screen, setScreen] = useState<GameScreen>("menu");
  const [gameConfig, setGameConfig] = useState<{
    deckId0: string;
    deckId1: string;
    name0: string;
    name1: string;
  } | null>(null);

  const handleStartGame = (
    deckId0: string,
    deckId1: string,
    name0: string,
    name1: string,
  ) => {
    setGameConfig({ deckId0, deckId1, name0, name1 });
    setScreen("game");
  };

  return (
    <div className="min-h-screen bg-gray-950 font-sans">
      {screen === "menu" && (
        <MainMenu
          onStartGame={handleStartGame}
          onBrowse={() => setScreen("browser")}
        />
      )}
      {screen === "browser" && (
        <CardBrowser onBack={() => setScreen("menu")} />
      )}
      {screen === "game" && gameConfig && (
        <GameBoard
          deckId0={gameConfig.deckId0}
          deckId1={gameConfig.deckId1}
          playerName0={gameConfig.name0}
          playerName1={gameConfig.name1}
          onExit={() => setScreen("menu")}
        />
      )}
    </div>
  );
}
