export function temperature(state: {end:string; rows:number[]; bars:string[]}): {
  endpoint():string; review():string; examine():string; chart(edit:boolean):string
  intervals:string[]; value(s:string):number
}
export function boxes(two:boolean,entries:string[][]): {
  figure():string; bands:string[]; labels:string[]; bad:false|undefined|{i:number;j:number;text:string}; text:string
}
