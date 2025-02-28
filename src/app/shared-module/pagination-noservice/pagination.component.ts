import { Component, Output, EventEmitter, Input } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-pagination-noservice',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.css']
})
export class PaginationNoServiceComponent {
  currentPage: number;
  public pagination;
  paginationSubject = new BehaviorSubject([]);
  
  @Output() pageChanged = new EventEmitter<{
    from: number;
    last_page: number;
    pages: number[];
  }>();

  @Output() selectPage = new EventEmitter<number>();

  // Gestion et retour des éléments de pagination
  paginate(from: number, totalPage: number) {
    let pagination = { before: false, pages: [], after: false };
    let i = 1;
    let currentPage = from;

    if (totalPage > 1) {
      if (from >= 3) {
        from -= 2;
      }

      if (from >= (totalPage - 2)) {
        // Logique supplémentaire ici si nécessaire
      }

      if ((totalPage > 5) && (currentPage <= totalPage) && (currentPage >= 3)) {
        while (from <= totalPage) {
          pagination.pages.push(from);
          if (i == 5) break;
          from++;
          i++;
        }
      } else {
        while (from <= totalPage) {
          pagination.pages.push(i);
          if (i == 5) break;
          from++;
          i++;
        }
      }
    }

    if (currentPage > 3) pagination.before = true;
    if (from < totalPage) pagination.after = true;

    this.pagination = pagination;
  }

  getPaginationSubject() {
    return this.paginationSubject.next(this.pagination);
  }

  getPagination() {
    return this.pagination;
  }

  @Input() set Pagination(pagination:{from: number, last_page: number}) {
    this.paginate(pagination.from, pagination.last_page);
    this.pagination.from = pagination.from;
    this.pagination.last_page = pagination.last_page;
    
    
    this.emitPageChanged();
    this.getPaginationSubject();
  }

  onChosePage(page: number) {
    this.selectPage.emit(page);
    this.pagination.from = page;
    this.emitPageChanged();
    this.getPaginationSubject();
  }

  emitPageChanged() {
    // Émission des données de pagination
    this.pageChanged.emit({
      from: this.pagination.from,
      last_page: this.pagination.last_page,
      pages: this.pagination.pages
    });
  }
}