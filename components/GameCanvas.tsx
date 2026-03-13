
import React, { useEffect, useRef } from 'react';
import { Point, Obstacle, Particle } from '../types';

interface GameCanvasProps {
  fingerPos: Point | null;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
  onTimeUpdate: (time: number) => void;
}

const GAME_DURATION = 60;
const OBSTACLE_COUNT = 7;
const SNAKE_SPEED = 3.5;
const SNAKE_LENGTH_INCREMENT = 6;
const INITIAL_SNAKE_LENGTH = 26;

const OBSTACLE_SRCS = ['./obstacle1.png','./obstacle2.png','./obstacle3.png'];

const GameCanvas: React.FC<GameCanvasProps> = ({
  fingerPos,
  onGameOver,
  onScoreUpdate,
  onTimeUpdate
}) => {

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);

  const obstacleImagesRef = useRef<HTMLImageElement[]>([]);
  const fingerPosRef = useRef<Point | null>(null);

  useEffect(() => {
    fingerPosRef.current = fingerPos;
  }, [fingerPos]);

  const snakeRef = useRef<Point[]>([]);
  const foodRef = useRef<Point>({ x: 0, y: 0 });
  const obstaclesRef = useRef<Obstacle[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const scoreRef = useRef(0);
  const timeLeftRef = useRef(GAME_DURATION);
  const lastTimeRef = useRef(Date.now());
  const isGameOverRef = useRef(false);

  /* ---------------- SAFE RANDOM POSITION ---------------- */

  const getRandomPosition = (
    width:number,
    height:number,
    obstacles:Obstacle[]
  ):Point => {

    let safe=false;
    let x=0,y=0;

    while(!safe){
      x=Math.random()*(width-100)+50;
      y=Math.random()*(height-100)+50;
      safe=true;

      for(const obs of obstacles){
        if(
          x>obs.x-30 &&
          x<obs.x+obs.width+30 &&
          y>obs.y-30 &&
          y<obs.y+obs.height+30
        ){
          safe=false;
          break;
        }
      }
    }
    return {x,y};
  };

  /* ---------------- INIT GAME ---------------- */

  const initGame=(width:number,height:number)=>{

    scoreRef.current=0;
    timeLeftRef.current=GAME_DURATION;
    isGameOverRef.current=false;
    lastTimeRef.current=Date.now();

    // ✅ FIXED INITIAL SNAKE (NO SAME OBJECT BUG)
    snakeRef.current=[];
    for(let i=0;i<INITIAL_SNAKE_LENGTH;i++){
      snakeRef.current.push({
        x:width/2-i*6,
        y:height/2
      });
    }

    particlesRef.current=[];

    const newObstacles: Obstacle[] = [];

for (let i = 0; i < OBSTACLE_COUNT; i++) {

  let placed = false;

  while (!placed) {

    const widthObs = 80 + Math.random() * 60;
    const heightObs = 80 + Math.random() * 60;

    const x = Math.random() * (width - widthObs);
    const y = Math.random() * (height - heightObs);

    placed = true;

    // check collision with existing obstacles
    for (const obs of newObstacles) {

      const overlap =
        x < obs.x + obs.width + 40 &&
        x + widthObs > obs.x - 40 &&
        y < obs.y + obs.height + 40 &&
        y + heightObs > obs.y - 40;

      if (overlap) {
        placed = false;
        break;
      }
    }

    if (placed) {
      newObstacles.push({
        x,
        y,
        width: widthObs,
        height: heightObs,
        imageIndex: Math.floor(
          Math.random() * OBSTACLE_SRCS.length
        )
      });
    }
  }
}

    obstaclesRef.current=newObstacles;
    foodRef.current=getRandomPosition(width,height,newObstacles);

    onScoreUpdate(0);
    onTimeUpdate(GAME_DURATION);
  };

  /* ---------------- IMAGE LOAD ---------------- */

  useEffect(()=>{
    obstacleImagesRef.current=OBSTACLE_SRCS.map(src=>{
      const img=new Image();
      img.src=src;
      return img;
    });
  },[]);

  /* ---------------- GAME LOOP ---------------- */

  const gameLoop=()=>{

    const canvas=canvasRef.current;
    if(!canvas||isGameOverRef.current) return;

    const ctx=canvas.getContext('2d');
    if(!ctx) return;

    const width=canvas.width;
    const height=canvas.height;

    const now=Date.now();
    const dt=(now-lastTimeRef.current)/1000;
    lastTimeRef.current=now;

    /* TIMER */
    timeLeftRef.current-=dt;
    if(timeLeftRef.current<=0){
      onGameOver(scoreRef.current);
      return;
    }
    onTimeUpdate(Math.ceil(timeLeftRef.current));

    const head={...snakeRef.current[0]};
    const finger=fingerPosRef.current;

    // ✅ pause if no finger
    if(!finger){
      requestRef.current=requestAnimationFrame(gameLoop);
      return;
    }

    const targetX=finger.x*width;
    const targetY=finger.y*height;

    const dx=targetX-head.x;
    const dy=targetY-head.y;
    const dist=Math.hypot(dx,dy);

    if(dist>5){
      head.x+=(dx/dist)*SNAKE_SPEED;
      head.y+=(dy/dist)*SNAKE_SPEED;
    }

    /* WALL */
    if(
      head.x<0||head.x>width||
      head.y<0||head.y>height
    ){
      onGameOver(scoreRef.current);
      return;
    }

    /* OBSTACLE */
    for(const obs of obstaclesRef.current){
      if(
        head.x>obs.x &&
        head.x<obs.x+obs.width &&
        head.y>obs.y &&
        head.y<obs.y+obs.height
      ){
        onGameOver(scoreRef.current);
        return;
      }
    }
/* FOOD */
let grew = false;

const distToFood = Math.hypot(
  head.x - foodRef.current.x,
  head.y - foodRef.current.y
);

if (distToFood < 25) {

  scoreRef.current += 10;
  onScoreUpdate(scoreRef.current);

  foodRef.current =
    getRandomPosition(width, height, obstaclesRef.current);

  grew = true;
}
    /* ✅ FIXED GROWTH SYSTEM */
    snakeRef.current.unshift(head);

    if(!grew){
      snakeRef.current.pop();
    }else{
      const tail=snakeRef.current[snakeRef.current.length-1];
      for(let i=0;i<SNAKE_LENGTH_INCREMENT;i++){
        snakeRef.current.push({x:tail.x,y:tail.y});
      }
    }

    /* SELF COLLISION (SAFE DISTANCE) */
    for(let i=40;i<snakeRef.current.length;i+=4){
      const seg=snakeRef.current[i];
      if(Math.hypot(head.x-seg.x,head.y-seg.y)<12){
        onGameOver(scoreRef.current);
        return;
      }
    }

    /* ---------------- DRAW ---------------- */

    ctx.clearRect(0,0,width,height);

    obstaclesRef.current.forEach(obs=>{
      const img=obstacleImagesRef.current[obs.imageIndex];
      if(img?.complete){
        ctx.drawImage(img,obs.x,obs.y,obs.width,obs.height);
      }
    });

    const pulse=1+Math.sin(now/100)*0.2;
    ctx.beginPath();
    ctx.arc(foodRef.current.x,foodRef.current.y,8*pulse,0,Math.PI*2);
    ctx.fillStyle="#fff";
    ctx.shadowBlur=20;
    ctx.shadowColor="#fbbf24";
    ctx.fill();

    /* THICK SNAKE */
    ctx.lineCap = "round";
ctx.lineJoin = "round";

const total = snakeRef.current.length;

for (let i = 1; i < total; i++) {

  const prev = snakeRef.current[i - 1];
  const curr = snakeRef.current[i];

  // position ratio
  const t = i / total;

  // GREEN → RED gradient
  const r = Math.floor(255 * t);
  const g = Math.floor(255 * (1 - t));
  const b = 60;

  ctx.beginPath();
  ctx.moveTo(prev.x, prev.y);
  ctx.lineTo(curr.x, curr.y);

  ctx.lineWidth = 10;
  ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;

  ctx.shadowBlur = 12;
  ctx.shadowColor = `rgb(${r}, ${g}, ${b})`;

  ctx.stroke();
}

    requestRef.current=requestAnimationFrame(gameLoop);
  };

  useEffect(()=>{
    const canvas=canvasRef.current;
    if(canvas){
      canvas.width=window.innerWidth;
      canvas.height=window.innerHeight;
      initGame(canvas.width,canvas.height);
      requestRef.current=requestAnimationFrame(gameLoop);
    }

    return()=>{
      if(requestRef.current)
        cancelAnimationFrame(requestRef.current);
    };
  },[]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full cursor-none"
    />
  );
};

export default GameCanvas;