<script lang="ts">
 import {letters} from './chapter'
 let back=false
</script>

<div class="note">
 {#if back}
  <img src="./liv.png" alt="Liv’s crayon drawing of a red train on a track circling her sleeping dog."/>
 {:else}
  <div class="stamp">NORDPOLEN</div>
  <small>Letter 1 of {letters.length}</small>
  <p>{letters[0][1]}</p>
  <span class="signature">— Liv</span>
 {/if}
 <button aria-pressed={back} onclick={()=>back=!back}>{back?'Read the letter':'Turn over for Liv’s drawing'} ↶</button>
</div>

<style>
 .note{position:relative;background:#fff9e7;color:#233e59;box-shadow:1px 3px 6px #67471825;margin:.85em 0;padding:.85em 1em .45em 1.5em;transform:rotate(-.45deg);border:1px solid #cebda0}
 .note:before{content:"";position:absolute;top:.5em;bottom:.5em;left:.55em;border-left:2px dashed #457452}
 .stamp{float:right;border:3px double #a03a30aa;color:#a03a30bf;transform:rotate(6deg);padding:.15em .6em;letter-spacing:.12em;font-size:.7em}
 small{color:var(--wine)}
 p,.signature{font:500 1.42em/1.2 Caveat,cursive}
 p{margin:.6em 0 .1em}
 button{display:block;margin:0 auto;border:0;background:transparent;color:#375b4c;font-size:.94em;text-decoration:underline;text-underline-offset:.2em}
 img{width:100%;height:min(28vh,260px);object-fit:contain;mix-blend-mode:multiply}
</style>
