import React, { useEffect, useState } from 'react';
import './App.css';


const Celula = ({x, y, celula, onClick, onContextMenu}) =>{
  return(
    <div className={`celula ${celula.aberta ? 'aberta' : ''} ${celula.bomba && celula.aberta ? 'bomba' : ''} ${celula.marcada ? 'marcada' : ''}`}
    data-x={x}
    data-y={y}
    onClick={() => onClick(x, y)} onContextMenu={(e) => onContextMenu(e, x, y)}>

      {celula.aberta && celula.vizinhos > 0 && !celula.bomba ? celula.vizinhos: ''}
    </div>
  );


}

const CampoMinado = () => {
  const largura = 10; 
  const altura = 10;
  const totalBombas = 10;

  const [tabuleiro, setTabuleiro] = useState([]);
  const [ bombas, setBombas] = useState([]);
  const [celulasAbertas, setCelulasAbertas] = useState(0);

  const criarTabuleiro = () => {
    const novoTabuleiro = [];
    for(let i = 0; i < altura; i++){
      novoTabuleiro[i] = [];
      for(let j = 0; j < largura; j++){
        novoTabuleiro[i][j] = {
          bomba: false,
          aberta: false,
          marcada: false,
          vizinhos: 0,
        }
      }
    }
      posicionarBombas(novoTabuleiro);
      calcularVizinhos(novoTabuleiro);
      setTabuleiro(novoTabuleiro);
    }


    const posicionarBombas = (tabuleiro) => {
      let bombasRestantes = totalBombas;

      const novasBombas = [];

      while(bombasRestantes > 0){
        const x = Math.floor(Math.random() * altura);
        const y = Math.floor(Math.random() * largura);

        if(!tabuleiro[x][y].bomba){
          tabuleiro[x][y].bomba = true;
          novasBombas.push({x, y});
          bombasRestantes--;
        }
      }
      setBombas(novasBombas);
    }


    const calcularVizinhos = (tabuleiro) =>{
      for (let i = 0; i < altura; i++){
        for(let j = 0; j < largura; j++){
          let vizinhos = 0;
          for(let k = -1; k  <= 1; k++){
            for(let l = -1; l <= 1; l++){
              const ni = i + k;
              const nj = j + l;
              if(ni >= 0 && ni < altura && nj >= 0 && nj < largura){
                if(tabuleiro[ni][nj].bomba){
                  vizinhos++;
                }
              }
            }
          }
          tabuleiro[i][j].vizinhos = vizinhos;
        }
      }
    }


    const abrirCelula = (x, y, event = null, board = null) => {
      if(event  && event.button === 2){
        event.preventDefault();
        marcarCelula(event, x, y);
        return;
      }

      const novaTabuleiro = board ? board : tabuleiro.map(row => row.map(cell => ({...cell})));
      const celula = novaTabuleiro[x][y];

      if(!celula || celula.aberta || celula.marcada) return;

      celula.aberta = true;
      setCelulasAbertas(n => n + 1);

      if(celula.bomba){
        revelarBombas();
        alert('Game Over!');
      } else {
        if(celula.vizinhos === 0){
          for(let i = -1; i <= 1; i++){
            for(let j = -1; j <= 1; j++){
              const nx = x + i;
              const ny = y + j;
              if(nx >= 0 && nx < altura && ny >= 0 && ny < largura){
                abrirCelula(nx, ny, null, novaTabuleiro);
              }
            }
          }
        }
        // verificar vitória considerando a contagem atualizada
        const abertas = novaTabuleiro.flat().filter(c => c.aberta).length;
        if(abertas === largura * altura - totalBombas){
          alert('Parabéns! Você venceu!');
        }
      }

      if(!board){
        setTabuleiro(novaTabuleiro);
      }
    }

    const marcarCelula = (event, x, y) => {
      if(event && event.preventDefault) event.preventDefault();
      const novaTabuleiro = tabuleiro.map(row => row.map(cell => ({...cell})));
      const celula = novaTabuleiro[x][y];

      if(!celula.aberta){
        celula.marcada = !celula.marcada;
        setTabuleiro(novaTabuleiro);
      }
    }


    const revelarBombas = () => {
      const novaTabuleiro = tabuleiro.map(row => row.map(cell => ({...cell})));
      bombas.forEach(({x, y}) => {
        novaTabuleiro[x][y].aberta = true;
      });
      setTabuleiro(novaTabuleiro);
    }

    useEffect(() => {
      criarTabuleiro();
    }, []);


    return(
        <> 
        <h1>campo Minado</h1>
      <div id="campo-minado">
        {tabuleiro.map((linha, x) =>  linha.map((celula, y) => (
          <Celula 
          key={`${x}-${y}`} 
          x={x} 
          y={y} 
          celula={celula} 
          onClick={abrirCelula} 
          onContextMenu={marcarCelula}
          />
        )))}
      </div>
      </>
  );
  

}
export default CampoMinado;