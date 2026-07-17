/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { Card, Player, GameState } from './types';
import { CardUI } from './components/CardUI';
import { PlayerSection } from './components/PlayerSection';
import { BoardSection } from './components/BoardSection';
import { GameEndModal } from './components/GameEndModal';
import { GoStopSelector } from './components/GoStopSelector';
import {
  ALL_CARDS,
  shuffleCards,
  calculateScore,
  getAICardToPlay,
  decideAIGoStop,
  getFinalScore
} from './utils/gameLogic';
import { RotateCcw, Award, Info } from 'lucide-react';

export default function App() {
  const [deck, setDeck] = useState<Card[]>([]);
  const [board, setBoard] = useState<Card[]>([]);
  const [user, setUser] = useState<Player>({
    id: 'user',
    name: '사용자',
    hand: [],
    captured: [],
    score: 0,
    goCount: 0,
    lastGoScore: 0
  });
  const [ai, setAi] = useState<Player>({
    id: 'ai',
    name: '컴퓨터 AI',
    hand: [],
    captured: [],
    score: 0,
    goCount: 0,
    lastGoScore: 0
  });
  const [turn, setTurn] = useState<'user' | 'ai'>('user');
  const [status, setStatus] = useState<GameState['status']>('playing');
  const [message, setMessage] = useState<string>('');
  const [subMessage, setSubMessage] = useState<string>('');
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [historyLogs, setHistoryLogs] = useState<string[]>([]);
  const [pendingMatch, setPendingMatch] = useState<GameState['pendingMatch']>(undefined);
  const [winner, setWinner] = useState<GameState['winner']>(undefined);
  const [showRules, setShowRules] = useState<boolean>(false);
  const [revealedDeckCard, setRevealedDeckCard] = useState<Card | null>(null);

  // Use a ref to always capture the absolute freshest state across asynchronous setTimeouts
  const gameStateRef = useRef({ deck, board, user, ai, turn, status });

  useEffect(() => {
    gameStateRef.current = { deck, board, user, ai, turn, status };
  }, [deck, board, user, ai, turn, status]);

  // Initialize new game
  const startNewGame = () => {
    const shuffled = shuffleCards(ALL_CARDS);

    // Redeal checks: avoid having all 4 cards of the same month on board initially
    let attempts = 0;
    let finalShuffled = shuffled;
    while (attempts < 10) {
      const boardCandidate = finalShuffled.slice(20, 28);
      const monthCounts: Record<number, number> = {};
      let hasFourOfAMonth = false;
      boardCandidate.forEach(c => {
        monthCounts[c.month] = (monthCounts[c.month] || 0) + 1;
        if (monthCounts[c.month] === 4) hasFourOfAMonth = true;
      });
      if (!hasFourOfAMonth) break;
      finalShuffled = shuffleCards(ALL_CARDS);
      attempts++;
    }

    // Hand/Board assignments
    const userHand = finalShuffled.slice(0, 10);
    const aiHand = finalShuffled.slice(10, 20);
    const startBoard = finalShuffled.slice(20, 28);
    const startDeck = finalShuffled.slice(28, 48);

    setUser({
      id: 'user',
      name: '사용자',
      hand: userHand.sort((a, b) => a.month - b.month),
      captured: [],
      score: 0,
      goCount: 0,
      lastGoScore: 0
    });

    setAi({
      id: 'ai',
      name: '컴퓨터 AI',
      hand: aiHand,
      captured: [],
      score: 0,
      goCount: 0,
      lastGoScore: 0
    });

    setBoard(startBoard);
    setDeck(startDeck);
    setTurn('user');
    setStatus('playing');
    setMessage('당신의 차례입니다. 손패에서 카드를 선택해 주세요.');
    setSubMessage('바닥에 같은 월의 카드가 있으면 매칭하여 획득할 수 있습니다.');
    setSelectedCard(null);
    setRevealedDeckCard(null);
    setIsProcessing(false);
    setPendingMatch(undefined);
    setWinner(undefined);
    setHistoryLogs(['🎴 새로운 대국이 개시되었습니다. 선(사용자)부터 시작합니다.']);
  };

  // Start game on mount
  useEffect(() => {
    startNewGame();
  }, []);

  // AI turn worker trigger
  useEffect(() => {
    if (turn === 'ai' && status === 'playing' && !isProcessing) {
      runAITurn();
    }
  }, [turn, status, isProcessing]);

  // Handle User selected card from their hand
  const handleUserSelectCard = (card: Card) => {
    if (isProcessing || turn !== 'user' || status !== 'playing') return;

    setSelectedCard(card);
    setIsProcessing(true);

    // 1. Remove selected card from user's hand
    setUser(prev => ({
      ...prev,
      hand: prev.hand.filter(h => h.id !== card.id)
    }));

    // 2. Scan board for matching months
    const boardMatches = board.filter(b => b.month === card.month);

    if (boardMatches.length === 2) {
      // Prompt selection
      setStatus('choosing_board_match');
      setPendingMatch({
        player: 'user',
        handCard: card,
        boardMatches: boardMatches,
        step: 'hand_match'
      });
      setMessage('바닥에 같은 월의 패가 2장 있습니다. 어떤 패를 가져올지 선택해 주세요.');
      setSubMessage('아래 매칭 카드 선택 창을 클릭해 주세요.');
      setIsProcessing(false); // unlock so user can click
    } else {
      executeUserStep1(card, boardMatches);
    }
  };

  // User Step 1 (Hand match resolution)
  const executeUserStep1 = (handCard: Card, selectedMatches: Card[]) => {
    let tempBoard = [...board];
    let turnCaptured: Card[] = [];

    if (selectedMatches.length === 0) {
      tempBoard.push(handCard);
      setHistoryLogs(prev => [...prev, `👤 내가 ${handCard.month}월 ${handCard.name.split(' ')[2]} 패를 바닥에 내려놓았습니다.`]);
    } else if (selectedMatches.length === 1) {
      const match = selectedMatches[0];
      tempBoard = tempBoard.filter(b => b.id !== match.id);
      turnCaptured.push(handCard, match);
      setHistoryLogs(prev => [...prev, `👤 내가 ${handCard.month}월 패로 바닥의 ${match.name} 패를 맞추었습니다.`]);
    } else if (selectedMatches.length === 3) {
      // 3 match sweep
      tempBoard = tempBoard.filter(b => !selectedMatches.some(m => m.id === b.id));
      turnCaptured.push(handCard, ...selectedMatches);
      setHistoryLogs(prev => [...prev, `👤 대박! 내가 ${handCard.month}월 싹쓸이(3장 획득)를 기록했습니다!`]);
    }

    setBoard(tempBoard);

    // Transition to draw top card from deck after delay
    setMessage('더미에서 카드를 뒤집는 중...');
    setSubMessage('어떤 월의 카드가 나올지 기대해 주세요.');

    setTimeout(() => {
      const currentDeck = gameStateRef.current.deck;
      if (currentDeck.length === 0) {
        resolveTurnCaptured('user', turnCaptured);
        return;
      }

      const drawCard = currentDeck[0];
      const nextDeck = currentDeck.slice(1);
      setDeck(nextDeck);
      setRevealedDeckCard(drawCard);

      // Search matching board cards for the drawn card
      const deckMatches = tempBoard.filter(b => b.month === drawCard.month);

      if (deckMatches.length === 2) {
        setStatus('choosing_board_match');
        setPendingMatch({
          player: 'user',
          handCard: handCard,
          boardMatches: turnCaptured,
          deckCard: drawCard,
          deckMatches: deckMatches,
          step: 'deck_match'
        });
        setMessage(`더미에서 ${drawCard.month}월 패가 나왔으나 바닥에 2장 있습니다. 어떤 패를 맞출지 선택하세요.`);
        setSubMessage(`더미 카드: ${drawCard.name}`);
        setIsProcessing(false);
      } else {
        executeUserStep2(turnCaptured, drawCard, deckMatches, tempBoard);
      }
    }, 1000);
  };

  // User Step 2 (Deck match resolution)
  const executeUserStep2 = (
    handCaptured: Card[],
    deckCard: Card,
    selectedDeckMatches: Card[],
    currentBoard: Card[]
  ) => {
    let finalBoard = [...currentBoard];
    let finalCaptured = [...handCaptured];

    if (selectedDeckMatches.length === 0) {
      finalBoard.push(deckCard);
      setHistoryLogs(prev => [...prev, `🔍 더미에서 ${deckCard.month}월 ${deckCard.name.split(' ')[2]} 패가 나와 바닥에 내려놓았습니다.`]);
    } else if (selectedDeckMatches.length === 1) {
      const match = selectedDeckMatches[0];
      finalBoard = finalBoard.filter(b => b.id !== match.id);
      finalCaptured.push(deckCard, match);
      setHistoryLogs(prev => [...prev, `🔍 더미에서 나온 ${deckCard.month}월 패가 바닥의 ${match.name} 패를 맞추었습니다.`]);
    } else if (selectedDeckMatches.length === 3) {
      finalBoard = finalBoard.filter(b => !selectedDeckMatches.some(m => m.id === b.id));
      finalCaptured.push(deckCard, ...selectedDeckMatches);
      setHistoryLogs(prev => [...prev, `🔍 대박! 더미에서 나온 ${deckCard.month}월 패로 바닥의 3장 패를 싹쓸이했습니다!`]);
    }

    setBoard(finalBoard);

    // Resolve captured cards
    resolveTurnCaptured('user', finalCaptured);
  };

  // Resolve matching choice if user had multiple board options
  const handleSelectMatchingBoardCard = (matchedCard: Card) => {
    if (!pendingMatch) return;

    const { handCard, boardMatches, deckCard, step } = pendingMatch;

    if (step === 'hand_match') {
      let tempBoard = board.filter(b => b.id !== matchedCard.id);
      const handCaptured = [handCard, matchedCard];
      setBoard(tempBoard);
      setHistoryLogs(prev => [...prev, `👤 내가 ${handCard.month}월 패로 바닥의 ${matchedCard.name} 패를 선택하여 획득했습니다.`]);

      setStatus('playing');
      setPendingMatch(undefined);
      setIsProcessing(true);

      setMessage('더미에서 카드를 뒤집는 중...');
      setSubMessage('과연 어떤 카드가 나타날까요?');

      setTimeout(() => {
        const currentDeck = gameStateRef.current.deck;
        if (currentDeck.length === 0) {
          resolveTurnCaptured('user', handCaptured);
          return;
        }

        const drawCard = currentDeck[0];
        const nextDeck = currentDeck.slice(1);
        setDeck(nextDeck);
        setRevealedDeckCard(drawCard);

        const deckMatches = tempBoard.filter(b => b.month === drawCard.month);

        if (deckMatches.length === 2) {
          setStatus('choosing_board_match');
          setPendingMatch({
            player: 'user',
            handCard: handCard,
            boardMatches: handCaptured,
            deckCard: drawCard,
            deckMatches: deckMatches,
            step: 'deck_match'
          });
          setMessage(`더미에서 ${drawCard.month}월 패가 나왔으나 바닥에 2장 있습니다. 어떤 패를 맞출지 선택하세요.`);
          setSubMessage(`더미 카드: ${drawCard.name}`);
          setIsProcessing(false);
        } else {
          executeUserStep2(handCaptured, drawCard, deckMatches, tempBoard);
        }
      }, 1000);

    } else if (step === 'deck_match') {
      let tempBoard = board.filter(b => b.id !== matchedCard.id);
      const finalCaptured = [...boardMatches, deckCard!, matchedCard];
      setBoard(tempBoard);
      setHistoryLogs(prev => [...prev, `🔍 더미의 ${deckCard!.name} 패로 바닥의 ${matchedCard.name} 패를 선택하여 맞췄습니다.`]);

      setStatus('playing');
      setPendingMatch(undefined);
      setIsProcessing(true);

      resolveTurnCaptured('user', finalCaptured);
    }
  };

  // Resolve Turn captured cards, check scores and Go/Stop eligibility
  const resolveTurnCaptured = (playerType: 'user' | 'ai', capturedThisTurn: Card[]) => {
    // Read from gameStateRef to get the exact up-to-date hand and captured arrays
    const currentUserState = gameStateRef.current.user;
    const currentAIState = gameStateRef.current.ai;

    const activePlayer = playerType === 'user' ? currentUserState : currentAIState;
    const otherPlayer = playerType === 'user' ? currentAIState : currentUserState;

    // Filter duplicates out of capturedThisTurn to be absolutely safe (prevent duplicate key/card bugs)
    const uniqueCapturedThisTurn = capturedThisTurn.filter((card, index, self) => 
      self.findIndex(c => c.id === card.id) === index
    );

    // Make sure we don't duplicate any cards already captured
    const existingCapturedIds = new Set(activePlayer.captured.map(c => c.id));
    const filteredCapturedThisTurn = uniqueCapturedThisTurn.filter(c => !existingCapturedIds.has(c.id));

    const updatedCaptured = [...activePlayer.captured, ...filteredCapturedThisTurn];
    const scoreResult = calculateScore(updatedCaptured);
    const finalScore = getFinalScore(scoreResult.total, activePlayer.goCount);

    // Keep Go count and adjust final score
    const updatedPlayer = {
      ...activePlayer,
      captured: updatedCaptured,
      score: finalScore
    };

    if (playerType === 'user') {
      setUser(updatedPlayer);

      // Score 7+ and strictly greater than the score of their previous Go choice
      const isEligibleForGoStop = scoreResult.total >= 7 && scoreResult.total > activePlayer.lastGoScore;

      if (isEligibleForGoStop) {
        setStatus('choosing_gostop');
        setMessage(`축하합니다! 현재 ${scoreResult.total}점으로 승리 요건을 마련했습니다.`);
        setSubMessage('고를 할지 스톱을 할지 결정해 주세요.');
        setIsProcessing(false);
      } else {
        checkNextTurnOrEnd('user', updatedPlayer, otherPlayer);
      }
    } else {
      setAi(updatedPlayer);

      const isEligibleForGoStop = scoreResult.total >= 7 && scoreResult.total > activePlayer.lastGoScore;

      if (isEligibleForGoStop) {
        const remainingHandCount = updatedPlayer.hand.length;
        const decision = decideAIGoStop(scoreResult.total, remainingHandCount);

        if (decision === 'go') {
          const nextGoCount = updatedPlayer.goCount + 1;
          const newScore = getFinalScore(scoreResult.total, nextGoCount);

          const aiWithGo = {
            ...updatedPlayer,
            goCount: nextGoCount,
            lastGoScore: scoreResult.total,
            score: newScore
          };
          setAi(aiWithGo);

          setHistoryLogs(prev => [...prev, `🖥️ 컴퓨터 AI가 현재 ${scoreResult.total}점에서 '고(GO)'를 선언했습니다! (${nextGoCount} 고)`]);
          setMessage('컴퓨터 AI가 고(GO)를 외쳤습니다! 대국이 더욱 흥미진진해집니다.');

          setTimeout(() => {
            // Read latest user state
            const latestUser = gameStateRef.current.user;
            checkNextTurnOrEnd('ai', aiWithGo, latestUser);
          }, 1500);
        } else {
          // Stop
          setHistoryLogs(prev => [...prev, `🖥️ 컴퓨터 AI가 '스톱(STOP)'을 외쳐 최종 승리를 가져갔습니다.`]);
          setMessage('컴퓨터 AI가 스톱(STOP)을 선언했습니다.');

          setTimeout(() => {
            setWinner('ai');
            setStatus('ended');
            setIsProcessing(false);
          }, 1200);
        }
      } else {
        checkNextTurnOrEnd('ai', updatedPlayer, otherPlayer);
      }
    }
  };

  // User Go
  const handleUserGo = () => {
    const nextGoCount = user.goCount + 1;
    const rawScore = calculateScore(user.captured).total;
    const finalScore = getFinalScore(rawScore, nextGoCount);

    const updatedUser = {
      ...user,
      goCount: nextGoCount,
      lastGoScore: rawScore, // store raw threshold
      score: finalScore
    };

    setUser(updatedUser);
    setStatus('playing');
    setHistoryLogs(prev => [...prev, `👤 내가 현재 ${rawScore}점에서 '고(GO)'를 선언했습니다! (${nextGoCount} 고)`]);
    setMessage('당신이 고(GO)를 선언했습니다! 게임이 계속 진행됩니다.');

    setTimeout(() => {
      checkNextTurnOrEnd('user', updatedUser, ai);
    }, 1500);
  };

  // User Stop
  const handleUserStop = () => {
    setHistoryLogs(prev => [...prev, `👤 내가 '스톱(STOP)'을 선언하며 이번 대국을 승리로 마쳤습니다.`]);
    setMessage('당신이 스톱(STOP)을 선언하며 최종 승리했습니다!');

    setTimeout(() => {
      setWinner('user');
      setStatus('ended');
      setIsProcessing(false);
    }, 1000);
  };

  // Evaluate Turn transition or End Game
  const checkNextTurnOrEnd = (
    currentPlayer: 'user' | 'ai',
    updatedCurrent: Player,
    otherPlayer: Player
  ) => {
    const isGameOver = updatedCurrent.hand.length === 0 && otherPlayer.hand.length === 0;

    if (isGameOver) {
      let gameWinner: GameState['winner'] = 'draw';
      if (updatedCurrent.score > otherPlayer.score) {
        gameWinner = currentPlayer;
      } else if (otherPlayer.score > updatedCurrent.score) {
        gameWinner = currentPlayer === 'user' ? 'ai' : 'user';
      } else {
        gameWinner = 'draw';
      }

      setWinner(gameWinner);
      setStatus('ended');
      setMessage('모든 손패가 소진되어 대국이 최종 종료되었습니다.');
      setIsProcessing(false);
    } else {
      const nextTurn = currentPlayer === 'user' ? 'ai' : 'user';
      setTurn(nextTurn);
      setIsProcessing(false);

      if (nextTurn === 'user') {
        setMessage('당신의 차례입니다. 손패에서 카드를 선택해 주세요.');
        setSubMessage('바닥에 같은 월의 카드가 있는지 잘 살펴보세요.');
      } else {
        setMessage('컴퓨터 AI가 신중하게 다음 수를 생각하고 있습니다...');
        setSubMessage('과연 컴퓨터는 어떤 카드를 매칭할까요?');
      }
    }
  };

  // AI Sequence Play
  const runAITurn = () => {
    // Read the absolute freshest up-to-date state from the ref
    const currentAI = gameStateRef.current.ai;
    const currentBoard = gameStateRef.current.board;

    if (turn !== 'ai' || status !== 'playing' || isProcessing) return;

    // Safety Check: if AI's hand is empty, skip to next turn or end
    if (currentAI.hand.length === 0) {
      setIsProcessing(false);
      const latestUser = gameStateRef.current.user;
      checkNextTurnOrEnd('ai', currentAI, latestUser);
      return;
    }

    setIsProcessing(true);

    // AI selects hand card index based on rule priority
    const cardIndex = getAICardToPlay(currentAI.hand, currentBoard);
    const aiPlayedCard = currentAI.hand[cardIndex];

    if (!aiPlayedCard) {
      setIsProcessing(false);
      const latestUser = gameStateRef.current.user;
      checkNextTurnOrEnd('ai', currentAI, latestUser);
      return;
    }

    // Remove from AI's hand
    setAi(prev => ({
      ...prev,
      hand: prev.hand.filter(h => h.id !== aiPlayedCard.id)
    }));

    // Scan matching months on board
    const boardMatches = currentBoard.filter(b => b.month === aiPlayedCard.month);

    let selectedMatches: Card[] = [];
    if (boardMatches.length === 2) {
      // AI prioritizes capturing cards in Gwang > Yul > Tti > Pi
      const typePriority = { '광': 4, '열끗': 3, '띠': 2, '피': 1 };
      const sortedMatches = [...boardMatches].sort((a, b) => typePriority[b.type] - typePriority[a.type]);
      selectedMatches = [sortedMatches[0]];
    } else {
      selectedMatches = boardMatches;
    }

    let tempBoard = [...currentBoard];
    let aiCaptured: Card[] = [];

    // AI Step 1: Execute played card
    if (selectedMatches.length === 0) {
      tempBoard.push(aiPlayedCard);
      setHistoryLogs(prev => [...prev, `🖥️ 컴퓨터가 ${aiPlayedCard.month}월 ${aiPlayedCard.name.split(' ')[2]} 패를 바닥에 내려놓았습니다.`]);
    } else if (selectedMatches.length === 1) {
      const match = selectedMatches[0];
      tempBoard = tempBoard.filter(b => b.id !== match.id);
      aiCaptured.push(aiPlayedCard, match);
      setHistoryLogs(prev => [...prev, `🖥️ 컴퓨터가 ${aiPlayedCard.month}월 패로 바닥의 ${match.name} 패를 맞추었습니다.`]);
    } else if (selectedMatches.length === 3) {
      // Sweep
      tempBoard = tempBoard.filter(b => !selectedMatches.some(m => m.id === b.id));
      aiCaptured.push(aiPlayedCard, ...selectedMatches);
      setHistoryLogs(prev => [...prev, `🖥️ 컴퓨터가 ${aiPlayedCard.month}월 싹쓸이(3장 획득)를 기록했습니다!`]);
    }

    setBoard(tempBoard);

    // Delay 1.2s before drawing card from deck
    setTimeout(() => {
      const currentDeck = gameStateRef.current.deck;
      if (currentDeck.length === 0) {
        resolveTurnCaptured('ai', aiCaptured);
        return;
      }

      const drawCard = currentDeck[0];
      const nextDeck = currentDeck.slice(1);
      setDeck(nextDeck);
      setRevealedDeckCard(drawCard);

      // Search deck card matches on board
      const deckMatches = tempBoard.filter(b => b.month === drawCard.month);
      let selectedDeckMatches: Card[] = [];

      if (deckMatches.length === 2) {
        const typePriority = { '광': 4, '열끗': 3, '띠': 2, '피': 1 };
        const sortedDeckMatches = [...deckMatches].sort((a, b) => typePriority[b.type] - typePriority[a.type]);
        selectedDeckMatches = [sortedDeckMatches[0]];
      } else {
        selectedDeckMatches = deckMatches;
      }

      let finalBoard = [...tempBoard];
      let finalCaptured = [...aiCaptured];

      // AI Step 2: Draw card
      if (selectedDeckMatches.length === 0) {
        finalBoard.push(drawCard);
        setHistoryLogs(prev => [...prev, `🔍 컴퓨터가 더미에서 뽑은 ${drawCard.month}월 ${drawCard.name.split(' ')[2]} 패를 바닥에 내려놓았습니다.`]);
      } else if (selectedDeckMatches.length === 1) {
        const match = selectedDeckMatches[0];
        finalBoard = finalBoard.filter(b => b.id !== match.id);
        finalCaptured.push(drawCard, match);
        setHistoryLogs(prev => [...prev, `🔍 컴퓨터가 더미에서 뽑은 ${drawCard.month}월 패로 바닥의 ${match.name} 패를 맞추었습니다.`]);
      } else if (selectedDeckMatches.length === 3) {
        finalBoard = finalBoard.filter(b => !selectedDeckMatches.some(m => m.id === b.id));
        finalCaptured.push(drawCard, ...selectedDeckMatches);
        setHistoryLogs(prev => [...prev, `🔍 컴퓨터가 더미에서 뽑은 ${drawCard.month}월 패로 바닥의 3장 패를 싹쓸이했습니다!`]);
      }

      setBoard(finalBoard);

      // Resolve turn
      resolveTurnCaptured('ai', finalCaptured);
    }, 1200);
  };

  const userScoreBreakdown = calculateScore(user.captured).breakdown;
  const aiScoreBreakdown = calculateScore(ai.captured).breakdown;

  return (
    <div className="min-h-screen bg-[#f3f0e8] text-neutral-800 font-sans pb-12 antialiased">
      
      {/* Header bar */}
      <header className="w-full bg-[#1a1a1a] text-[#f7f5f0] py-4.5 px-4 sm:px-6 shadow-md border-b border-neutral-800">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl sm:text-2xl">🎴</span>
            <h1 className="text-lg sm:text-xl font-black font-serif tracking-tight text-amber-400">
              한국 전통 맞고 게임
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowRules(!showRules)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg text-xs font-semibold cursor-pointer border border-neutral-700"
            >
              <Info className="w-3.5 h-3.5" /> 규칙 보기
            </button>
            
            <button
              onClick={startNewGame}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-red-700 hover:bg-red-600 text-white rounded-lg text-xs font-bold shadow transition-all active:scale-97 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 새 게임 시작
            </button>
          </div>
        </div>
      </header>

      {/* Main playboard container */}
      <main className="max-w-6xl mx-auto px-3 sm:px-5 py-4">
        
        {/* Rules Accordion / Guide Box */}
        {showRules && (
          <div className="mb-5 p-5 bg-white border-2 border-neutral-300 rounded-2xl shadow-xs animate-fade-in relative">
            <button 
              onClick={() => setShowRules(false)}
              className="absolute top-3 right-3 text-neutral-400 hover:text-neutral-700 text-sm font-bold cursor-pointer"
            >
              닫기 ✕
            </button>
            <h3 className="font-serif font-black text-sm text-neutral-900 mb-3 flex items-center gap-1">
              <Award className="w-4 h-4 text-amber-600" /> 기본 맞고 점수 룰 안내
            </h3>
            <ul className="text-xs text-neutral-600 space-y-1.5 leading-relaxed list-disc list-inside">
              <li><strong>광 (Gwang)</strong>: 3장 획득 시 3점 (비광 포함 시 2점), 4장 획득 시 4점, 5장 획득 시 15점</li>
              <li><strong>열끗 (Yul)</strong>: 5장 획득 시 1점 (이후 1장당 +1점), <strong>고도리(2, 4, 8월 날개 패)</strong> 3장 모으면 +5점 추가</li>
              <li><strong>띠 (Tti)</strong>: 5장 획득 시 1점 (이후 1장당 +1점), <strong>홍단 / 청단 / 초단</strong> 세트 완성 시 각각 +3점 추가</li>
              <li><strong>피 (Pi)</strong>: 일반 피 1장, <strong>쌍피(11월, 12월 특수패)</strong>는 피 2장으로 계산. 피 합산 10장 모으면 1점 (이후 1장당 +1점)</li>
              <li><strong>고(Go) 조건</strong>: 한 판에서 <strong>7점 이상</strong>을 획득하면 고 또는 스톱 선언 가능. 고를 할 때마다 최종 점수에 +1점 추가!</li>
            </ul>
          </div>
        )}

        <div className="flex flex-col gap-4">
          
          {/* 1. Computer Player Area (Top) */}
          <PlayerSection
            player={ai}
            isAI={true}
            isCurrentTurn={turn === 'ai'}
            scoreBreakdown={aiScoreBreakdown}
          />

          {/* 2. Public Board Center Area */}
          <BoardSection
            boardCards={board}
            deckCount={deck.length}
            currentTurn={turn}
            message={message}
            subMessage={subMessage}
            selectedMonth={selectedCard?.month}
            historyLogs={historyLogs}
            revealedDeckCard={revealedDeckCard}
          />

          {/* 3. Inline Multiple Match Selector Panel */}
          {status === 'choosing_board_match' && pendingMatch && pendingMatch.player === 'user' && (
            <div className="p-5 bg-amber-50 border-2 border-amber-500 rounded-2xl flex flex-col items-center justify-center text-center shadow-md animate-bounce">
              <h3 className="font-bold text-amber-900 text-sm mb-2 flex items-center gap-1.5 font-serif">
                🔔 매칭할 바닥패 선택 (선택 단계)
              </h3>
              <p className="text-xs text-amber-700 mb-4 max-w-lg">
                내가 낸 카드 <strong>[{pendingMatch.step === 'hand_match' ? pendingMatch.handCard.name : pendingMatch.deckCard?.name}]</strong>와(과) 
                동일한 월의 패가 바닥에 2장 깔려 있습니다. 둘 중 어떤 카드를 획득하여 내 Captured 덱으로 수집할지 클릭해 주세요.
              </p>
              
              <div className="flex gap-6 items-center justify-center flex-wrap">
                {pendingMatch.step === 'hand_match' ? (
                  pendingMatch.boardMatches.map((matchedCard) => (
                    <div key={matchedCard.id} className="flex flex-col items-center gap-2">
                      <CardUI
                        card={matchedCard}
                        isFaceDown={false}
                        onClick={() => handleSelectMatchingBoardCard(matchedCard)}
                        size="lg"
                      />
                      <button
                        onClick={() => handleSelectMatchingBoardCard(matchedCard)}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg shadow cursor-pointer active:scale-95 transition-all"
                      >
                        이 패 선택
                      </button>
                    </div>
                  ))
                ) : (
                  pendingMatch.deckMatches?.map((matchedCard) => (
                    <div key={matchedCard.id} className="flex flex-col items-center gap-2">
                      <CardUI
                        card={matchedCard}
                        isFaceDown={false}
                        onClick={() => handleSelectMatchingBoardCard(matchedCard)}
                        size="lg"
                      />
                      <button
                        onClick={() => handleSelectMatchingBoardCard(matchedCard)}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg shadow cursor-pointer active:scale-95 transition-all"
                      >
                        이 패 선택
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 4. User Player Area (Bottom) */}
          <PlayerSection
            player={user}
            isAI={false}
            isCurrentTurn={turn === 'user'}
            scoreBreakdown={userScoreBreakdown}
            selectedCardId={selectedCard?.id}
            onSelectCard={handleUserSelectCard}
          />

        </div>
      </main>

      {/* 5. Go or Stop Overlay Decision screen */}
      {status === 'choosing_gostop' && (
        <GoStopSelector
          score={calculateScore(user.captured).total}
          onGo={handleUserGo}
          onStop={handleUserStop}
        />
      )}

      {/* 6. Game Over Modal Dialog */}
      {status === 'ended' && (
        <GameEndModal
          user={user}
          ai={ai}
          winner={winner}
          onRestart={startNewGame}
        />
      )}

      {/* Footer traditional copyright label */}
      <footer className="text-center py-8 text-[11px] text-neutral-400 font-serif tracking-widest uppercase">
        © 2026 Korean Traditional Craft Studio • 100% Client-Side Pure Engine
      </footer>

    </div>
  );
}
