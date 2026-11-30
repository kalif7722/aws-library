type Shape = {src:string; width:number; height:number};
type Source = Shape & {id:string; origin?:string};
type Module = {id:string; lessons:Source[]};
type Placement = Shape & {origin:string; source?:{course:string;module:string;lessonId:string}};
export function resolveFoundationVisual(lesson:Placement, manifests?:Record<string,Module[]>):Shape;
