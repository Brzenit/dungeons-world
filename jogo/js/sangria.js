/* Sangramento, a marca do Kael. Cada corte abre uma ferida, até cinco ao mesmo tempo, e enquanto elas estão abertas a
   pessoa perde vida aos poucos. Um golpe final em quem já tem as cinco abre todas de uma vez: é a Hemorragia. */
export const SANGRIA={max:5,dura:6,passo:.5,dano:78,hemo:2700,cura:.04};
export class Sangria{
 constructor(){this.zera()}
 zera(){this.n=0;this.t=0;this.k=0}
 get cheia(){return this.n>=SANGRIA.max}
 abre(q=1){this.n=Math.min(SANGRIA.max,this.n+q);this.t=SANGRIA.dura}
 // devolve quantas feridas doem agora (0 quando ainda não é a hora)
 passo(dt){if(!this.n)return 0;if((this.t-=dt)<=0){this.zera();return 0}this.k+=dt;if(this.k<SANGRIA.passo)return 0;this.k-=SANGRIA.passo;return this.n}
}
