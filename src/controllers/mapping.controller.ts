import { Controller, Get, Path, Route, Tags } from "@tsoa/runtime";
import { getClient } from "../common/elasticsearch_client";

@Route("/mapping")
@Tags("mapping")
export class MappingController extends Controller {
    @Get("{index}")
    public async getMapping(@Path("index") index: string): Promise<any> {
        const client = getClient();

        return await (client as any).indices.getMapping({index: index});        
    }
}