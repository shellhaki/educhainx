interface CertificateData{
  studentName: string;
  studentEmail: string;
  matricNumber: string;
  courseTitle: string;
  instructorName: string;
  instructorDID: string;
  institution: string;
  completionDate: string;
  grade: string;
  certificateImageTxId: string;
}


export function buildCertificateMetadata(data: CertificateData) {
  return{
    name: `EduchainX-${data.courseTitle}`,
    description: `This certificate verifies that ${data.studentName} successfully completed ${data.courseTitle}, taught by ${data.instructorName} at ${data.institution} via EduchainX`,
    image: `https://arweave.net/${data.certificateImageTxId}`,
    external_url: `educhainx-2.vercel.app`,
    attributes: [
      {trait_type: "Course", value: data.courseTitle},
      {trait_type: "Student", value: data.studentName},
      { trait_type: "Matric Number", value: data.matricNumber },
      { trait_type: "Institution", value: data.institution },
      { trait_type: "Instructor", value: data.instructorName },
      { trait_type: "Instructor DID", value: data.instructorDID },
      { trait_type: "Completion Date", value: data.completionDate },
      { trait_type: "Grade", value: data.grade },
    ]

  }
}