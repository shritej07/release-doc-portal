import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { saveAs } from 'file-saver';

@Injectable({
  providedIn: 'root'
})
export class DocGeneratorService {

  constructor(private http: HttpClient) {}

  generate(model: any): Observable<any> {

    return new Observable(observer => {

      const templatePath = this.getTemplatePath(model.projectType);

      if (!templatePath) {
        observer.error('Template not configured for selected project');
        return;
      }

      this.http.get(templatePath, { responseType: 'arraybuffer' })
        .subscribe({
          next: (data: ArrayBuffer) => {

            try {

              const zip = new PizZip(data);

              const doc = new Docxtemplater(zip, {
                paragraphLoop: true,
                linebreaks: true
              });

              // Inject values into template
              doc.setData({
                date: model.date,
                author: model.author,
                release: model.release,
                snow: model.snow,
                shortDescription: model.shortDescription,
                fullVersion: model.release + '.' + model.version
              });

              doc.render();

              const blob = doc.getZip().generate({
                type: 'blob',
                mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
              });

              // Auto Version Increment Logic
              const history = JSON.parse(localStorage.getItem('docHistory') || '[]');

              const sameSnowEntries = history.filter(
                (item: any) => item.snow === model.snow
              );

              const nextVersionNumber = sameSnowEntries.length;

              const versionSuffix = 'V' + nextVersionNumber.toString().padStart(2, '0');

              const fileName = `LINUX_ECCS_${model.snow}_${versionSuffix}.docx`;

              saveAs(blob, fileName);

              // Save to history
              history.push({
                project: model.projectType,
                release: model.release,
                snow: model.snow,
                date: model.date,
                version: versionSuffix
              });

              localStorage.setItem('docHistory', JSON.stringify(history));

              observer.next(true);
              observer.complete();

            } catch (error) {
              observer.error(error);
            }
          },
          error: (err) => observer.error(err)
        });

    });
  }

  private getTemplatePath(projectType: string): string {

    switch (projectType) {
      case 'ibo':
        return 'assets/templates/ibo-template.docx';

      case 'aguidef':
        return 'assets/templates/aguidef-template.docx';

      default:
        return '';
    }
  }
}
