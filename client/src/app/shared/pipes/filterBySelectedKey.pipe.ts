import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'filterBySelectedKey',
    pure: false
})
export class filterBySelectedKeyPipe implements PipeTransform {
    transform(items: any[], filter: { [key: string]: boolean }): any {
        if (!items || !filter) {
            return items;
        }
       
        return items.filter(item => filter[item]===true);
    }
}
