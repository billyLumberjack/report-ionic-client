import { Component, Input, ViewEncapsulation, ChangeDetectionStrategy, AfterViewInit, OnDestroy } from '@angular/core';
import { NavController } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';
import { SharedReportsProvider } from '../../providers/shared/shared';
import * as leaflet from 'leaflet';

@Component({
    selector: 'report',
    templateUrl: 'report.html',
    styleUrls: ['report.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ReportComponent implements AfterViewInit, OnDestroy {

  @Input() report;
  private miniMap: any = null;

  constructor(
    public navCtrl: NavController,
    private storage: Storage,
    private shared: SharedReportsProvider
  ) {}

  ngAfterViewInit(): void {
    if (this.report?.geometry?.coordinates && this.report?._id) {
      this.initMiniMap();
    }
  }

  ngOnDestroy(): void {
    if (this.miniMap) {
      this.miniMap.remove();
      this.miniMap = null;
    }
  }

  private initMiniMap(): void {
    const container = document.getElementById('card-map-' + this.report._id);
    if (!container) return;
    try {
      this.miniMap = leaflet.map(container, {
        center: this.report.geometry.coordinates,
        zoom: 13,
        dragging: false,
        zoomControl: false,
        scrollWheelZoom: false,
        touchZoom: false,
        doubleClickZoom: false,
        keyboard: false,
        boxZoom: false,
        attributionControl: false,
      });
      leaflet.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        { maxZoom: 18, subdomains: ['a', 'b', 'c'] }
      ).addTo(this.miniMap);
      container.style.pointerEvents = 'none';
      // Leaflet reads container size before CSS layout is finalised; invalidate once the container has real dimensions
      const ro = new ResizeObserver(() => {
        if (this.miniMap && container.getBoundingClientRect().width > 0) {
          this.miniMap.invalidateSize();
          ro.disconnect();
        }
      });
      ro.observe(container);
    } catch (error) {
      console.warn('Mini-map init error:', error);
    }
  }

  itemSelected(obj) {

    // Mark as visited in-memory straight away so the eye icon shows as soon as
    // we navigate back (the feed objects are shared, so this persists on return).
    obj.Visited = true;

    this.storage.get('visited_report').then((visited_report_array) => {

      if (visited_report_array == undefined) {
        this.storage.set('visited_report', [obj._id]);
      }
      else if (visited_report_array.indexOf(obj._id) === -1) {
        this.storage.set('visited_report', visited_report_array.concat([obj._id]));
      }

      this.shared.selectedReport = obj;
      this.navCtrl.navigateForward('/report-details');
    });

  }

}
