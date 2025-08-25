import { Button } from "@/components/ui/button"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-sm border p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Terms and conditions</h1>
        </div>

        <div className="prose prose-sm max-w-none mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Terms and conditions</h2>

          <div className="space-y-4 text-gray-600 text-sm leading-relaxed">
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque non augue sit amet ultricies semper.
              Morbi eget dolor sed ante lacinia fermentum.
            </p>

            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque non augue sit amet ultricies semper.
              Morbi eget dolor sed ante lacinia fermentum.
            </p>

            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque non augue sit amet ultricies semper.
              Morbi eget dolor sed ante lacinia fermentum.
            </p>

            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque non augue sit amet ultricies semper.
              Morbi eget dolor sed ante lacinia fermentum.
            </p>

            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque non augue sit amet ultricies semper.
              Morbi eget dolor sed ante lacinia fermentum.
            </p>

            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque non augue sit amet ultricies semper.
              Morbi eget dolor sed ante lacinia fermentum.
            </p>
          </div>
        </div>

        <div className="flex space-x-4">
          <Button className="flex-1 bg-kipesa-green hover:bg-green-700 text-white">Agree</Button>
          <Button variant="outline" className="flex-1 bg-transparent">
            Cancel
          </Button>
        </div>
      </div>
    </div>
  )
}
