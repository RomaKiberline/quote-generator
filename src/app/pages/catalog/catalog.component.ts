import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QuoteService, QuoteCategory } from '../../services/quote.service';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss'
})
export class CatalogComponent implements OnInit {
  allCategories: QuoteCategory[] = [];
  categories: QuoteCategory[] = [];
  expandedCategories = new Set<string>();
  totalQuotes = 0;
  searchTerm = '';
  animationStates = new Map<string, 'expanding' | 'collapsing' | null>();
  sortType: 'name-asc' | 'name-desc' | 'count-desc' | 'count-asc' = 'name-asc';

  constructor(private quoteService: QuoteService) {}

  ngOnInit() {
    this.allCategories = this.quoteService.getQuotesByCategory();
    this.categories = [...this.allCategories];
    this.totalQuotes = this.quoteService.getAllQuotes().length;
  }

  toggleCategory(categoryName: string) {
    if (this.expandedCategories.has(categoryName)) {
      this.animationStates.set(categoryName, 'collapsing');
      setTimeout(() => {
        this.expandedCategories.delete(categoryName);
        this.animationStates.set(categoryName, null);
      }, 300);
    } else {
      this.expandedCategories.add(categoryName);
      this.animationStates.set(categoryName, 'expanding');
      setTimeout(() => {
        this.animationStates.set(categoryName, null);
      }, 400);
    }
  }

  getAnimationClass(categoryName: string): string {
    const state = this.animationStates.get(categoryName);
    return state ? state : '';
  }

  onSortChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.sortType = target.value as 'name-asc' | 'name-desc' | 'count-desc' | 'count-asc';
    
    this.animateCategories();
    setTimeout(() => {
      this.applySorting();
    }, 300);
  }

  private animateCategories() {
    const items = document.querySelectorAll('.category-item');
    items.forEach((item, index) => {
      setTimeout(() => {
        (item as HTMLElement).style.opacity = '0';
        (item as HTMLElement).style.transform = 'translateY(20px)';
      }, index * 50);
    });
  }

  private applySorting() {
    let sorted = [...this.allCategories];
    
    switch (this.sortType) {
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'count-desc':
        sorted.sort((a, b) => b.count - a.count);
        break;
      case 'count-asc':
        sorted.sort((a, b) => a.count - b.count);
        break;
    }
    
    this.categories = sorted;
    
    setTimeout(() => {
      const items = document.querySelectorAll('.category-item');
      items.forEach((item, index) => {
        setTimeout(() => {
          (item as HTMLElement).style.opacity = '1';
          (item as HTMLElement).style.transform = 'translateY(0)';
        }, index * 100);
      });
    }, 50);
  }

  onSearchChange(event: Event) {
    const target = event.target as HTMLInputElement;
    this.searchTerm = target.value.toLowerCase();
    this.filterCategories();
  }

  private filterCategories() {
    if (!this.searchTerm) {
      this.applySorting();
      return;
    }

    const filtered = this.allCategories.map(category => {
      const filteredQuotes = category.quotes.filter(quote => 
        quote.text.toLowerCase().includes(this.searchTerm) ||
        quote.author.toLowerCase().includes(this.searchTerm) ||
        quote.category.toLowerCase().includes(this.searchTerm)
      );

      return {
        ...category,
        quotes: filteredQuotes,
        count: filteredQuotes.length
      };
    }).filter(category => category.count > 0);

    this.categories = filtered;
    this.applySorting();
  }
}
