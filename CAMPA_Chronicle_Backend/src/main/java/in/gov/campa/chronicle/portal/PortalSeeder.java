package in.gov.campa.chronicle.portal;

import java.time.LocalDate;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Seeds default homepage content once; everything is editable from "Portal content" afterwards. */
@Component
@Order(50)
public class PortalSeeder implements ApplicationRunner {
    private final PortalItemRepository items;

    public PortalSeeder(PortalItemRepository items) {
        this.items = items;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (items.count() > 0) return;
        int o = 0;
        add(PortalItem.Type.SLIDE, "Restoring India's Forests",
                "", "/assets/home/slide-forest.svg", null, o++);
        add(PortalItem.Type.SLIDE, "CAMPA Chronicle - the quarterly e-Newsletter",
                "Stories, data and voices from the field, curated by National CAMPA", "/assets/home/slide-chronicle.jpg", "/news", o++);
        add(PortalItem.Type.SLIDE, "Conservation Stories. Shared Knowledge. Collective Impact.",
                "Guiding conservation efforts through shared knowledge", "/assets/home/slide-logbook.svg", "/login", o++);

        o = 0;
        notice("Guidelines for Third Party Monitoring & Evaluation of CAMPA works (2024-25)", LocalDate.of(2025, 4, 10), true, o++);
        notice("Annual Plan of Operations (APO) 2025-26 - submission timelines for State CAMPAs", LocalDate.of(2025, 3, 28), true, o++);
        notice("Call for content: CAMPA Chronicle Q1 2025-26 - Theme: Water & Soil Conservation", LocalDate.of(2025, 3, 15), false, o++);
        notice("Revised M&E framework - indicator score bands for plantation activities", LocalDate.of(2025, 2, 20), false, o++);
        notice("Circular on geo-tagging of photographs for site inspections", LocalDate.of(2025, 1, 30), false, o++);
        notice("Minutes of the Executive Committee meeting of National CAMPA", LocalDate.of(2024, 12, 18), false, o++);

        o = 0;
        event("National Workshop on Third Party Monitoring & Evaluation of CAMPA works", "Indira Paryavaran Bhawan, New Delhi", LocalDate.of(2025, 5, 22), o++);
        event("Regional Conference on Compensatory Afforestation - Eastern States", "Bhubaneswar, Odisha", LocalDate.of(2025, 2, 12), o++);
        event("Capacity building for DFOs on Harit GyaanKosh & CAMPA Chronicle", "Virtual", LocalDate.of(2024, 11, 7), o++);
        event("Meeting of the Governing Body of National CAMPA", "New Delhi", LocalDate.of(2024, 9, 25), o++);

        o = 0;
        person(PortalItem.Type.MINISTER, "Shri Bhupender Yadav", "Hon'ble Minister of Environment, Forest and Climate Change", o++);
        person(PortalItem.Type.MINISTER, "Shri Kirti Vardhan Singh", "Hon'ble Minister of State for Environment, Forest and Climate Change", o++);

        o = 0;
        person(PortalItem.Type.DIGNITARY, "Shri Narendra Bhooshan", "Secretary, MoEF&CC", o++);
        person(PortalItem.Type.DIGNITARY, "Shri Santosh Tewari", "DGF & Special Secretary, MoEF&CC", o++);
        person(PortalItem.Type.DIGNITARY, "Shri Anand Mohan", "CEO, National Authority CAMPA", o++);

        o = 0;
        link("Ministry of Environment, Forest and Climate Change", "https://moef.gov.in", o++);
        link("PARIVESH portal", "https://parivesh.nic.in", o++);
        link("Forest Survey of India", "https://fsi.nic.in", o++);
        link("India.gov.in - National Portal", "https://www.india.gov.in", o++);
    }

    private PortalItem base(PortalItem.Type t, String title, int order) {
        PortalItem p = new PortalItem();
        p.setType(t);
        p.setTitle(title);
        p.setSortOrder(order);
        return p;
    }

    private void add(PortalItem.Type t, String title, String sub, String imageUrl, String link, int order) {
        PortalItem p = base(t, title, order);
        p.setSubtitle(sub);
        p.setDescription(imageUrl);
        p.setUrl(link);
        items.save(p);
    }

    private void notice(String title, LocalDate d, boolean highlight, int order) {
        PortalItem p = base(PortalItem.Type.NOTICE, title, order);
        p.setItemDate(d);
        p.setHighlight(highlight);
        items.save(p);
    }

    private void event(String title, String venue, LocalDate d, int order) {
        PortalItem p = base(PortalItem.Type.EVENT, title, order);
        p.setSubtitle(venue);
        p.setItemDate(d);
        items.save(p);
    }

    private void person(PortalItem.Type t, String name, String designation, int order) {
        PortalItem p = base(t, name, order);
        p.setSubtitle(designation);
        items.save(p);
    }

    private void link(String title, String url, int order) {
        PortalItem p = base(PortalItem.Type.LINK, title, order);
        p.setUrl(url);
        items.save(p);
    }
}
