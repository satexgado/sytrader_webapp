import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
//COMPONENTS
import { PaginationComponent } from './pagination/pagination.component';

// DOWNLOADED
import { TranslateModule } from '@ngx-translate/core';
import { NgxPicaModule } from 'ngx-pica';
import { AngularEditorModule } from '@kolkov/angular-editor';

//CREATED
import { AffectateurComponent } from './affectateur/affectateur.component';
import { AgePipe } from '../pipes/age.pipe';
import { HeaderComponent } from './header/header.component';
import { NodataComponent } from './nodata/nodata.component';
import { ConfirmComponent } from './confirm/confirm.component';
import { OrderStatusComponent } from './order-status/order-status.component';
import { LoadingComponent } from './loading/loading.component';
import { TruncateStrPipe } from '../pipes/truncate-str.pipe';
import { FileManagerComponent } from './file-manager/file-manager.component';
import { DragDropDirective } from './file-manager/dragfile.directive';
import { InlineEditComponent } from './inline-edit/inline-edit.component';
import { TranlateObjectPipe } from '../pipes/tranlate-object.pipe';
import { JumbotromComponent } from './jumbotrom/jumbotrom.component';
import { AdminMenuComponent } from './admin-menu/admin-menu.component';
import { UnavaibleComponent } from './unavaible/unavaible.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { SidebarRightComponent } from './sidebar-right/sidebar-right.component';
// CONCERIGERIE
import { ColorPipe } from '../pipes/color.pipe';
import { GenerateBackgroundPipe } from '../pipes/generate-background.pipe';
import { SearchResultHeaderComponent } from './search-result-header/search-result-header.component';
import { NumberAbbrPipe } from '../pipes/number-abbr.pipe';
import { MoneyPipe } from '../pipes/money.pipe';
import { CardTableDirective } from './card-table/card-table.directive';
import { FormFieldsDirective } from './form-fields/form-fields.directive';
import { CurrencyFiguresComponent } from './currency-figures/currency-figures.component';
import { DemoNoticeComponent } from './demo-notice/demo-notice.component';
import { AuthLayoutComponent } from './auth-layout/auth-layout.component';
import { LoadErrorComponent } from './load-error/load-error.component';
import { CurrencySwitchComponent } from './currency-switch/currency-switch.component';
import { SummaryCardComponent } from './summary-card/summary-card.component';
import { internationalPhoneNumberPipe } from '../pipes/international-number.pipe';
import { IsAuthorizedPipe } from '../pipes/is-authorized.pipe';
import { SumPipe } from '../pipes/sum.pipe';
import { totalProductPerPackagePipe } from '../pipes/total-product-per-package.pipe';
import { packageQuantityOnTotalProductPipe } from '../pipes/package-quantity-on-total-product.pipe';
import { PackageNameAbbreviationPipe } from '../pipes/package-name-abbreviation.pipe';
import { UnitPricePipe } from '../pipes/unit.price.pipe';
import { ProductSearchInputComponent } from './product-search-input/product-search-input.component';
import { SelectFirstOptionDirective } from '../directives/select-first-option.directive';
import { MinValueDirective } from '../directives/min-value.directive';
import { PaginationNoServiceComponent } from './pagination-noservice/pagination.component';


import { HintComponent } from './hint/hint.component';
import { TourComponent } from './tour/tour.component';
import { HelpPanelComponent } from './help-panel/help-panel.component';
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    NgxPicaModule,
    AngularEditorModule
  ],
  declarations: [
    HintComponent,
    TourComponent,
    HelpPanelComponent,
    ConfirmComponent,
    OrderStatusComponent,
    CardTableDirective,
    FormFieldsDirective,
    CurrencyFiguresComponent,
    DemoNoticeComponent,
    AuthLayoutComponent,
    LoadErrorComponent,
    CurrencySwitchComponent,
    SummaryCardComponent,
    PaginationComponent,
    PaginationNoServiceComponent,
    AgePipe,
    TruncateStrPipe,
    TranlateObjectPipe,
    GenerateBackgroundPipe,
    DragDropDirective,
    SelectFirstOptionDirective,
    MinValueDirective,
    AffectateurComponent,
    FileManagerComponent,
    HeaderComponent,
    NodataComponent,
    LoadingComponent,
    InlineEditComponent,
    JumbotromComponent,
    AdminMenuComponent,
    UnavaibleComponent,
    SidebarComponent,
    SidebarRightComponent,
    MoneyPipe,
    ColorPipe,
    NumberAbbrPipe,
    SearchResultHeaderComponent,
    internationalPhoneNumberPipe,
    IsAuthorizedPipe,
    SumPipe,
    totalProductPerPackagePipe,
    packageQuantityOnTotalProductPipe,
    PackageNameAbbreviationPipe,
    UnitPricePipe,
    ProductSearchInputComponent

  ],

  exports: [
    HintComponent,
    TourComponent,
    HelpPanelComponent,
    ConfirmComponent,
    OrderStatusComponent,
    CardTableDirective,
    FormFieldsDirective,
    CurrencyFiguresComponent,
    DemoNoticeComponent,
    AuthLayoutComponent,
    LoadErrorComponent,
    CurrencySwitchComponent,
    SummaryCardComponent,
    PaginationComponent,
    PaginationNoServiceComponent,
    AffectateurComponent,
    FileManagerComponent,
    AngularEditorModule,
    HeaderComponent,
    CommonModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    NodataComponent,
    LoadingComponent,
    AgePipe,
    DragDropDirective,
    SelectFirstOptionDirective,
    MinValueDirective,
    TruncateStrPipe,
    TranlateObjectPipe,
    GenerateBackgroundPipe,
    TranslateModule,
    JumbotromComponent,
    AdminMenuComponent,
    UnavaibleComponent,
    SearchResultHeaderComponent,
    MoneyPipe,
    //custom
    SidebarComponent,
    SidebarRightComponent,
    ColorPipe,
    NumberAbbrPipe,
    internationalPhoneNumberPipe,
    IsAuthorizedPipe,
    SumPipe,
    totalProductPerPackagePipe,
    packageQuantityOnTotalProductPipe,
    PackageNameAbbreviationPipe,
    UnitPricePipe,

    //into this project only
    ProductSearchInputComponent
  ],
})
export class SharedModule { }
