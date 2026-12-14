import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ProductService } from '../Services/product.service';
import Swal from 'sweetalert2';
import { LoggerService } from '../Services/logger.service';
import { debounceTime, Subject } from 'rxjs';
import { AuthService } from '../Services/auth.service';
import { CategoryService } from '../Services/category.service';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { CartService } from '../Services/cart.service';
import { AppRoles } from '../enums/role.enums';

@Component({
  selector: 'app-customer-product',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyPipe, FormsModule, MatFormFieldModule, MatSelectModule, MatInputModule, MatProgressSpinnerModule],
  templateUrl: './customer-product.html',
  styleUrl: './customer-product.css',

})
export class CustomerProduct implements OnInit {
  products: any[] = [];
  private readonly baseUrl = 'https://localhost:5287';
  private readonly defaultImage = '/images/default-product.png';

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private router: Router,
    private logger: LoggerService,
    private cartService: CartService,
    private authService: AuthService,


  ) { }

  currentPage: number = 1;
  pageSize: number = 12;
  totalPages: number = 0;
  totalCount: number = 0;
  pages: number[] = [];
  productId = '';

  categories: any[] = [];
  searchSubject = new Subject<string>();
  currentKeyword: string = '';
  private categoriesMap = new Map<string, string>();
  showFilter = false;

  minPrice: number | null = null;
  maxPrice: number | null = null;

  value = '';
  viewValue = '';
  selectedCategoryId = '';
  filterCategory = '';
  loading = false;

  public AppRoles = AppRoles;
  userRole = '';

  ngOnInit() {
    this.loadData();
    this.searchSubject.pipe(debounceTime(2000)).subscribe(keyword => {
      this.performSearch(keyword);
    });

    this.authService.role$.subscribe((role) => {
      this.userRole = role;
    });
  }

  loadData() {
    this.loading = true;
    this.categoryService.getCategories().subscribe({
      next: (res) => {
        if (res.status === 200 && res.data) {
          this.categories = res.data.map((category: any) => ({
            ...category,
            value: category.id,
            viewValue: category.name
          }));
          this.categoriesMap.clear();
          for (const category of res.data) {
            this.categoriesMap.set(category.id, category.name);
          }
        }
        this.loadProducts();
        this.loading = false;

      },
      error: (err) => {
        this.logger.error('Failed to load categories', err);
        this.loadProducts();
      },
    });
  }

  loadProducts() {
    this.productService.getProducts(this.currentPage, this.pageSize).subscribe({
      next: (res) => {
        if (res.status === 200 && res.data) {
          const pagedResult = res.data;

          this.products = pagedResult.items;

          //Pagination
          this.totalPages = pagedResult.totalPages || 0;
          this.totalCount = pagedResult.totalCount || 0;
          this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);

          window.scrollTo({ top: 0, behavior: 'smooth' }); //scroll to top when pagination
        }
      },
      error: (err) => {
        this.logger.error('Failed to load products, Error: ${err}');
        Swal.fire('Error', 'Failed to load products', 'error');
      }
    });
  }

  onPageChange(page: number) {
    if (page < 1 || page > this.totalPages || page === this.currentPage) {
      return;
    }
    this.currentPage = page;

    if (this.currentKeyword && this.currentKeyword.trim() !== '') {
      this.performSearch(this.currentKeyword);
      return;
    }
    if (this.selectedCategoryId) {
      this.toggleFilter();
      this.applyFilter();
      return;
    }
    this.loadProducts();
  }

  getProductImageUrl(imageUrl: string | null): string {
    if (!imageUrl || imageUrl === 'null') {
      return this.defaultImage;
    }
    if (imageUrl.startsWith('http')) {
      return imageUrl;
    }

    const cleanPath = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
    return `${this.baseUrl}${cleanPath}`;
  }

  goToProductDetails(productId: string) {
    this.productService.setProductId(productId);
    this.router.navigate(['/product-detail']);
  }

  addToCart(event: Event, product: any) {
    event.stopPropagation();
    if (this.userRole) {
      this.cartService.addToCart(product.id, 1).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Added to Cart',
            text: `${product.name} has been added to your cart!`,
            timer: 1500,
            showConfirmButton: false
          });

          this.cartService.getCart().subscribe(res => {
            const items = res.data?.items || [];
            this.cartService.setQuantity(items.length);
          });
        }
      });
    }
    else {
      Swal.fire({
        icon: 'warning',
        title: 'Login Required',
        text: 'Please log in to continue adding items to your cart!',
        showCancelButton: true,
        confirmButtonText: 'Login',
        cancelButtonText: 'Cancel',
        reverseButtons: true
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.href = '/login';
        }
      });
    }
  }


  onSearch(event: any) {
    const keyword = event.target.value;
    this.currentKeyword = keyword;
    this.searchSubject.next(keyword);
  }

  performSearch(keyword: string) {
    this.currentKeyword = keyword;

    if (!keyword.trim()) {
      this.loadProducts();
      return;
    }

    this.productService
      .searchProducts(keyword, this.currentPage, this.pageSize)
      .subscribe({
        next: (res) => {
          const pagedResult = res.value;

          this.products = pagedResult.items.map((product: any) => ({
            ...product,
            categoryName: this.categoriesMap.get(product.categoryId) || 'N/A',
          }));

          this.totalPages = pagedResult.totalPages;
          this.totalCount = pagedResult.totalCount;
        }
      });
  }

  toggleFilter() {
    this.showFilter = !this.showFilter;
  }
  applyFilter() {
    this.toggleFilter();

    if (this.selectedCategoryId) {
      this.productService.filterProducts(this.selectedCategoryId, this.currentPage, this.pageSize).subscribe({
        next: (res) => {
          if (res.value) {
            const pagedResult = res.value;

            this.products = pagedResult.items.map((product: any) => ({
              ...product,
              categoryName: this.categoriesMap.get(product.categoryId) || 'N/A',
            }));

            this.totalPages = pagedResult.totalPages;
            this.totalCount = pagedResult.totalCount;
            this.filterCategorySelected();
          }
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'Failed',
            text: err.errors || 'Failed to filter products.',
            heightAuto: false,
          });
        }
      });
    }

  }

  reset() {
    this.minPrice = null;
    this.maxPrice = null;
    this.selectedCategoryId = '';
    this.filterCategory = '';
    this.toggleFilter();
    this.loadData();
  }

  filterCategorySelected() {
    this.filterCategory = this.categoriesMap.get(this.selectedCategoryId) || '';
  }

  resetFilterCategory() {
    this.filterCategory = '';
    this.selectedCategoryId = '';
    this.loadData();
  }

  public get isCustomer(): boolean {
    return this.userRole === this.AppRoles.Customer;
  }

}
