import { Module } from "@nestjs/common";
import { ActivityModule } from "./modules/activity/activity.module.js";
import { AddressModule } from "./modules/address/address.module.js";
import { LocationModule } from "./modules/location/location.module.js";
import { MetadataModule } from "./modules/metadata/metadata.module.js";
import { PreferencesModule } from "./modules/preferences/preferences.module.js";
import { ProfileModule } from "./modules/profile/profile.module.js";

@Module({
  imports: [
    ProfileModule,
    PreferencesModule,
    AddressModule,
    LocationModule,
    MetadataModule,
    ActivityModule,
  ],
  providers: [],
})
export class AppModule {}
